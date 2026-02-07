import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Title,
  Text,
  Paper,
  Table,
  Group,
  Button,
  ActionIcon,
  Image,
  TextInput,
  Switch,
  FileInput,
  Stack,
  Modal,
  Skeleton,
  Badge
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconEdit, IconTrash, IconUpload } from '@tabler/icons-react';
import api from '../../api/axios';

export default function AdminBanners() {
  const [editBanner, setEditBanner] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [formOpened, { open: openForm, close: closeForm }] = useDisclosure(false);
  const [deleteOpened, { open: openDelete, close: closeDelete }] = useDisclosure(false);
  const [uploading, setUploading] = useState(false);
  
  const queryClient = useQueryClient();

  const form = useForm({
    initialValues: {
      title: '',
      subtitle: '',
      image: '',
      link: '',
      buttonText: 'Keşfet',
      isActive: true,
      order: 0
    },
    validate: {
      title: (value) => (value.length >= 2 ? null : 'Başlık gerekli'),
      image: (value) => (value ? null : 'Görsel gerekli')
    }
  });

  const { data: banners, isLoading } = useQuery({
    queryKey: ['admin', 'banners'],
    queryFn: async () => {
      const res = await api.get('/admin/banners');
      return res.data?.banners || res.data || [];
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editBanner) {
        return api.put(`/admin/banners/${editBanner._id}`, data);
      }
      return api.post('/admin/banners', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'banners']);
      queryClient.invalidateQueries(['banners']);
      notifications.show({
        title: 'Başarılı',
        message: editBanner ? 'Banner güncellendi' : 'Banner oluşturuldu',
        color: 'green'
      });
      closeForm();
      form.reset();
      setEditBanner(null);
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
      await api.delete(`/admin/banners/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'banners']);
      queryClient.invalidateQueries(['banners']);
      notifications.show({
        title: 'Başarılı',
        message: 'Banner silindi',
        color: 'green'
      });
      closeDelete();
    },
    onError: (error) => {
      notifications.show({
        title: 'Hata',
        message: error.response?.data?.message || 'Banner silinemedi',
        color: 'red'
      });
    }
  });

  const handleEdit = (banner) => {
    setEditBanner(banner);
    form.setValues({
      title: banner.title,
      subtitle: banner.subtitle || '',
      image: banner.image,
      link: banner.link || '',
      buttonText: banner.buttonText || 'Keşfet',
      isActive: banner.isActive ?? true,
      order: banner.order || 0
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
    setEditBanner(null);
    form.reset();
    openForm();
  };

  return (
    <Stack gap="lg">
      <Group justify="space-between">
        <Title order={2} style={{ fontFamily: 'Playfair Display, serif' }}>
          Bannerlar
        </Title>
        <Button color="orange" leftSection={<IconPlus size={18} />} onClick={handleAdd}>
          Yeni Banner
        </Button>
      </Group>

      <Paper p="lg" radius="md" withBorder>
        {isLoading ? (
          <Stack gap="xs">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} height={80} />
            ))}
          </Stack>
        ) : (
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Görsel</Table.Th>
                <Table.Th>Başlık</Table.Th>
                <Table.Th>Alt Başlık</Table.Th>
                <Table.Th>Sıra</Table.Th>
                <Table.Th>Durum</Table.Th>
                <Table.Th>İşlemler</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {banners?.length === 0 ? (
                <Table.Tr>
                  <Table.Td colSpan={6}>
                    <Text ta="center" c="dimmed" py="md">
                      Banner bulunamadı
                    </Text>
                  </Table.Td>
                </Table.Tr>
              ) : (
                banners?.map((banner) => (
                  <Table.Tr key={banner._id}>
                    <Table.Td>
                      <Image
                        src={banner.image}
                        alt={banner.title}
                        w={100}
                        h={50}
                        radius="sm"
                        fit="cover"
                        fallbackSrc="https://placehold.co/100x50?text=Banner"
                      />
                    </Table.Td>
                    <Table.Td>
                      <Text fw={500}>{banner.title}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" c="dimmed" lineClamp={1}>
                        {banner.subtitle || '-'}
                      </Text>
                    </Table.Td>
                    <Table.Td>{banner.order}</Table.Td>
                    <Table.Td>
                      <Badge color={banner.isActive ? 'green' : 'gray'} variant="light">
                        {banner.isActive ? 'Aktif' : 'Pasif'}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <ActionIcon
                          variant="subtle"
                          color="blue"
                          onClick={() => handleEdit(banner)}
                        >
                          <IconEdit size={18} />
                        </ActionIcon>
                        <ActionIcon
                          variant="subtle"
                          color="red"
                          onClick={() => handleDelete(banner._id)}
                        >
                          <IconTrash size={18} />
                        </ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))
              )}
            </Table.Tbody>
          </Table>
        )}
      </Paper>

      {/* Add/Edit Modal */}
      <Modal 
        opened={formOpened} 
        onClose={closeForm} 
        title={editBanner ? 'Banner Düzenle' : 'Yeni Banner'}
        size="lg"
      >
        <form onSubmit={form.onSubmit((values) => saveMutation.mutate(values))}>
          <Stack gap="md">
            <TextInput
              label="Başlık"
              placeholder="Banner başlığı"
              {...form.getInputProps('title')}
            />
            <TextInput
              label="Alt Başlık"
              placeholder="Opsiyonel"
              {...form.getInputProps('subtitle')}
            />
            <TextInput
              label="Link"
              placeholder="/urunler"
              {...form.getInputProps('link')}
            />
            <TextInput
              label="Buton Metni"
              placeholder="Keşfet"
              {...form.getInputProps('buttonText')}
            />
            {form.values.image && (
              <Image
                src={form.values.image}
                alt="Banner görseli"
                h={200}
                radius="sm"
                fit="cover"
              />
            )}
            <FileInput
              label="Görsel"
              placeholder="Görsel yükle (1920x600 önerilen)"
              accept="image/*"
              leftSection={<IconUpload size={16} />}
              onChange={handleImageUpload}
              disabled={uploading}
            />
            <Group>
              <Switch
                label="Aktif"
                {...form.getInputProps('isActive', { type: 'checkbox' })}
              />
              <TextInput
                label="Sıra"
                type="number"
                w={100}
                {...form.getInputProps('order')}
              />
            </Group>
            <Group justify="flex-end" mt="md">
              <Button variant="subtle" onClick={closeForm}>İptal</Button>
              <Button color="orange" type="submit" loading={saveMutation.isPending}>
                {editBanner ? 'Güncelle' : 'Kaydet'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal opened={deleteOpened} onClose={closeDelete} title="Banner Sil" centered>
        <Text mb="lg">Bu banner'ı silmek istediğinizden emin misiniz?</Text>
        <Group justify="flex-end">
          <Button variant="subtle" onClick={closeDelete}>İptal</Button>
          <Button 
            color="red" 
            onClick={() => deleteMutation.mutate(deleteId)}
            loading={deleteMutation.isPending}
          >
            Sil
          </Button>
        </Group>
      </Modal>
    </Stack>
  );
}
