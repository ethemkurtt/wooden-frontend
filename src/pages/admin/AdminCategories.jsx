import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Title,
  Text,
  Paper,
  Group,
  Button,
  ActionIcon,
  Image,
  TextInput,
  Textarea,
  FileInput,
  Stack,
  Modal,
  Skeleton,
  Switch,
  Badge,
  NumberInput,
  Box,
  rem,
  Collapse,
  UnstyledButton,
  Select,
  ThemeIcon,
  Tooltip
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { 
  IconPlus, 
  IconEdit, 
  IconTrash, 
  IconUpload, 
  IconChevronRight,
  IconChevronDown,
  IconFolder,
  IconFolderOpen,
  IconCategory
} from '@tabler/icons-react';
import api from '../../api/axios';

// Kategori Ağacı Öğesi
function CategoryTreeItem({ category, categories, level = 0, onEdit, onDelete, onToggleMenu, onToggleHomepage, onToggleActive }) {
  const [opened, setOpened] = useState(true);
  
  // Alt kategorileri bul
  const children = categories.filter(c => c.parent?._id === category._id || c.parent === category._id);
  const hasChildren = children.length > 0;

  return (
    <Box>
      <Paper
        p="sm"
        mb="xs"
        withBorder
        style={{
          marginLeft: level * 24,
          borderLeft: level > 0 ? '3px solid #8B4513' : 'none',
          background: level === 0 ? '#faf8f5' : 'white'
        }}
      >
        <Group justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            {hasChildren ? (
              <UnstyledButton onClick={() => setOpened(!opened)}>
                {opened ? <IconChevronDown size={18} /> : <IconChevronRight size={18} />}
              </UnstyledButton>
            ) : (
              <Box w={18} />
            )}
            
            <ThemeIcon 
              size="md" 
              variant="light" 
              color={level === 0 ? 'orange' : 'gray'}
            >
              {hasChildren && opened ? <IconFolderOpen size={16} /> : 
               hasChildren ? <IconFolder size={16} /> : <IconCategory size={16} />}
            </ThemeIcon>
            
            <Box>
              <Text fw={level === 0 ? 600 : 500} size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                {category.name}
              </Text>
              <Text size="xs" c="dimmed">{category.slug}</Text>
            </Box>
            
            {category.productCount > 0 && (
              <Badge size="sm" variant="light" color="blue">
                {category.productCount} ürün
              </Badge>
            )}
          </Group>

          <Group gap="xs" wrap="nowrap">
            <Tooltip label="Menüde Göster">
              <Switch
                size="xs"
                checked={category.showInMenu}
                onChange={() => onToggleMenu(category)}
                color="orange"
              />
            </Tooltip>
            <Tooltip label="Anasayfada">
              <Switch
                size="xs"
                checked={category.showInHomepage}
                onChange={() => onToggleHomepage(category)}
                color="teal"
              />
            </Tooltip>
            <Tooltip label="Aktif">
              <Switch
                size="xs"
                checked={category.isActive}
                onChange={() => onToggleActive(category)}
                color="green"
              />
            </Tooltip>
            <ActionIcon variant="subtle" color="blue" onClick={() => onEdit(category)}>
              <IconEdit size={16} />
            </ActionIcon>
            <ActionIcon variant="subtle" color="red" onClick={() => onDelete(category._id)}>
              <IconTrash size={16} />
            </ActionIcon>
          </Group>
        </Group>
      </Paper>

      {hasChildren && (
        <Collapse in={opened}>
          {children.map(child => (
            <CategoryTreeItem
              key={child._id}
              category={child}
              categories={categories}
              level={level + 1}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleMenu={onToggleMenu}
              onToggleHomepage={onToggleHomepage}
              onToggleActive={onToggleActive}
            />
          ))}
        </Collapse>
      )}
    </Box>
  );
}

export default function AdminCategories() {
  const [editCategory, setEditCategory] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [formOpened, { open: openForm, close: closeForm }] = useDisclosure(false);
  const [deleteOpened, { open: openDelete, close: closeDelete }] = useDisclosure(false);
  const [uploading, setUploading] = useState(false);
  
  const queryClient = useQueryClient();

  const form = useForm({
    initialValues: {
      name: '',
      description: '',
      image: '',
      parent: '',
      order: 0,
      showInMenu: false,
      showInHomepage: false,
      isActive: true
    },
    validate: {
      name: (value) => (value.length >= 2 ? null : 'Kategori adı gerekli')
    }
  });

  const { data: categories, isLoading } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: async () => {
      const res = await api.get('/admin/categories');
      return res.data || [];
    }
  });

  // Ana kategoriler (parent'ı olmayan)
  const rootCategories = useMemo(() => {
    if (!categories) return [];
    return categories.filter(c => !c.parent).sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [categories]);

  // Parent seçimi için dropdown data
  const parentOptions = useMemo(() => {
    if (!categories) return [];
    return [
      { value: '', label: '-- Ana Kategori --' },
      ...categories
        .filter(c => !c.parent) // Sadece ana kategoriler parent olabilir
        .map(c => ({ value: c._id, label: c.name }))
    ];
  }, [categories]);

  // Menüde gösterilen kategoriler
  const menuCategories = useMemo(() => {
    if (!categories) return [];
    return categories.filter(c => c.showInMenu).sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [categories]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const payload = { ...data };
      if (!payload.parent) delete payload.parent;
      
      if (editCategory) {
        return api.put(`/admin/categories/${editCategory._id}`, payload);
      }
      return api.post('/admin/categories', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'categories']);
      queryClient.invalidateQueries(['categories']);
      notifications.show({
        title: 'Başarılı',
        message: editCategory ? 'Kategori güncellendi' : 'Kategori oluşturuldu',
        color: 'green'
      });
      closeForm();
      form.reset();
      setEditCategory(null);
    },
    onError: (error) => {
      notifications.show({
        title: 'Hata',
        message: error.response?.data?.message || 'İşlem başarısız',
        color: 'red'
      });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/admin/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'categories']);
      queryClient.invalidateQueries(['categories']);
      notifications.show({
        title: 'Başarılı',
        message: 'Kategori silindi',
        color: 'green'
      });
      closeDelete();
    },
    onError: (error) => {
      notifications.show({
        title: 'Hata',
        message: error.response?.data?.message || 'Kategori silinemedi',
        color: 'red'
      });
    }
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, field, value }) => {
      return api.put(`/admin/categories/${id}`, { [field]: value });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'categories']);
      queryClient.invalidateQueries(['categories']);
    }
  });

  const handleEdit = (category) => {
    setEditCategory(category);
    form.setValues({
      name: category.name,
      description: category.description || '',
      image: category.image || '',
      parent: category.parent?._id || category.parent || '',
      order: category.order || 0,
      showInMenu: category.showInMenu || false,
      showInHomepage: category.showInHomepage || false,
      isActive: category.isActive !== false
    });
    openForm();
  };

  const handleDelete = (id) => {
    setDeleteId(id);
    openDelete();
  };

  const handleImageUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.post('/upload', formData);
      form.setFieldValue('image', res.data.url);
    } catch (error) {
      notifications.show({
        title: 'Hata',
        message: 'Görsel yüklenemedi',
        color: 'red'
      });
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = () => {
    setEditCategory(null);
    form.reset();
    openForm();
  };

  const handleToggle = (category, field) => {
    toggleMutation.mutate({
      id: category._id,
      field,
      value: !category[field]
    });
  };

  return (
    <Stack gap="lg">
      <Group justify="space-between">
        <Title order={2} style={{ fontFamily: 'Work Sans, sans-serif' }}>
          Kategoriler
        </Title>
        <Button 
          leftSection={<IconPlus size={18} />} 
          onClick={handleAdd}
          style={{
            background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
            fontFamily: 'Work Sans, sans-serif'
          }}
        >
          Yeni Kategori
        </Button>
      </Group>

      {/* Header Menü Önizleme */}
      <Paper p="md" radius="md" withBorder>
        <Text fw={600} mb="sm" size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
          Header Menüsünde Görünecek Kategoriler
        </Text>
        {menuCategories.length === 0 ? (
          <Text c="dimmed" size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Henüz hiçbir kategori menüde gösterilmek için seçilmedi.
          </Text>
        ) : (
          <Group gap="xs">
            {menuCategories.map((cat, idx) => (
              <Badge 
                key={cat._id} 
                size="md" 
                color="orange"
                variant="light"
                style={{ fontFamily: 'Work Sans, sans-serif' }}
              >
                {idx + 1}. {cat.name}
              </Badge>
            ))}
          </Group>
        )}
      </Paper>

      {/* Kategori Ağacı */}
      <Paper p="lg" radius="md" withBorder>
        <Group justify="space-between" mb="md">
          <Text fw={600} style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Kategori Ağacı ({categories?.length || 0} kategori)
          </Text>
        </Group>
        
        {isLoading ? (
          <Stack gap="xs">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} height={60} />
            ))}
          </Stack>
        ) : rootCategories.length === 0 ? (
          <Text ta="center" c="dimmed" py="xl" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Henüz kategori eklenmemiş
          </Text>
        ) : (
          <Box>
            {rootCategories.map(category => (
              <CategoryTreeItem
                key={category._id}
                category={category}
                categories={categories}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleMenu={(c) => handleToggle(c, 'showInMenu')}
                onToggleHomepage={(c) => handleToggle(c, 'showInHomepage')}
                onToggleActive={(c) => handleToggle(c, 'isActive')}
              />
            ))}
          </Box>
        )}
      </Paper>

      {/* Add/Edit Modal */}
      <Modal 
        opened={formOpened} 
        onClose={closeForm} 
        title={
          <Text fw={600} style={{ fontFamily: 'Work Sans, sans-serif' }}>
            {editCategory ? 'Kategori Düzenle' : 'Yeni Kategori'}
          </Text>
        }
        size="md"
      >
        <form onSubmit={form.onSubmit((values) => saveMutation.mutate(values))}>
          <Stack gap="md">
            <TextInput
              label="Kategori Adı"
              placeholder="Kategori adını girin"
              required
              styles={{
                label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                input: { fontFamily: 'Work Sans, sans-serif' }
              }}
              {...form.getInputProps('name')}
            />
            
            <Select
              label="Üst Kategori"
              placeholder="Ana kategori için boş bırakın"
              data={parentOptions.filter(p => p.value !== editCategory?._id)}
              clearable
              styles={{
                label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                input: { fontFamily: 'Work Sans, sans-serif' }
              }}
              {...form.getInputProps('parent')}
            />
            
            <Textarea
              label="Açıklama"
              placeholder="Opsiyonel"
              styles={{
                label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                input: { fontFamily: 'Work Sans, sans-serif' }
              }}
              {...form.getInputProps('description')}
            />
            
            <NumberInput
              label="Sıra"
              placeholder="0"
              min={0}
              styles={{
                label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                input: { fontFamily: 'Work Sans, sans-serif' }
              }}
              {...form.getInputProps('order')}
            />
            
            <Group grow>
              <Switch
                label="Menüde Göster"
                color="orange"
                styles={{ label: { fontFamily: 'Work Sans, sans-serif' } }}
                {...form.getInputProps('showInMenu', { type: 'checkbox' })}
              />
              <Switch
                label="Anasayfada"
                color="teal"
                styles={{ label: { fontFamily: 'Work Sans, sans-serif' } }}
                {...form.getInputProps('showInHomepage', { type: 'checkbox' })}
              />
            </Group>
            
            <Switch
              label="Aktif"
              color="green"
              styles={{ label: { fontFamily: 'Work Sans, sans-serif' } }}
              {...form.getInputProps('isActive', { type: 'checkbox' })}
            />
            
            {form.values.image && (
              <Image
                src={form.values.image}
                alt="Kategori görseli"
                h={120}
                radius="sm"
                fit="cover"
              />
            )}
            
            <FileInput
              label="Görsel"
              placeholder="Görsel yükle"
              accept="image/*"
              leftSection={<IconUpload size={16} />}
              onChange={handleImageUpload}
              disabled={uploading}
              styles={{
                label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 }
              }}
            />
            
            <Group justify="flex-end" mt="md">
              <Button 
                variant="subtle" 
                onClick={closeForm}
                style={{ fontFamily: 'Work Sans, sans-serif' }}
              >
                İptal
              </Button>
              <Button 
                type="submit" 
                loading={saveMutation.isPending}
                style={{
                  background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
                  fontFamily: 'Work Sans, sans-serif'
                }}
              >
                {editCategory ? 'Güncelle' : 'Kaydet'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal 
        opened={deleteOpened} 
        onClose={closeDelete} 
        title={<Text fw={600} style={{ fontFamily: 'Work Sans, sans-serif' }}>Kategori Sil</Text>}
        centered
      >
        <Text mb="lg" style={{ fontFamily: 'Work Sans, sans-serif' }}>
          Bu kategoriyi silmek istediğinizden emin misiniz? Alt kategoriler de silinecektir.
        </Text>
        <Group justify="flex-end">
          <Button variant="subtle" onClick={closeDelete} style={{ fontFamily: 'Work Sans, sans-serif' }}>
            İptal
          </Button>
          <Button 
            color="red" 
            onClick={() => deleteMutation.mutate(deleteId)}
            loading={deleteMutation.isPending}
            style={{ fontFamily: 'Work Sans, sans-serif' }}
          >
            Sil
          </Button>
        </Group>
      </Modal>
    </Stack>
  );
}
