import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Container,
  Title,
  Paper,
  Table,
  Group,
  Text,
  Button,
  ActionIcon,
  Modal,
  TextInput,
  Textarea,
  Select,
  ColorInput,
  Switch,
  Badge,
  Stack,
  NumberInput,
  ThemeIcon,
  Box,
  Loader,
  rem
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconCheck,
  IconWash,
  IconClock,
  IconHandGrab,
  IconCertificate,
  IconStar,
  IconSparkles,
  IconLeaf,
  IconRecycle,
  IconShieldCheck,
  IconGift
} from '@tabler/icons-react';
import api from '../../api/axios';

// Kullanılabilir ikonlar
const availableIcons = [
  { value: 'IconCheck', label: 'Onay', icon: IconCheck },
  { value: 'IconWash', label: 'Yıkanabilir', icon: IconWash },
  { value: 'IconClock', label: 'Saat/Yıl', icon: IconClock },
  { value: 'IconHandGrab', label: 'El Yapımı', icon: IconHandGrab },
  { value: 'IconCertificate', label: 'Sertifikalı', icon: IconCertificate },
  { value: 'IconStar', label: 'Yıldız', icon: IconStar },
  { value: 'IconSparkles', label: 'Özel', icon: IconSparkles },
  { value: 'IconLeaf', label: 'Doğal', icon: IconLeaf },
  { value: 'IconRecycle', label: 'Geri Dönüşüm', icon: IconRecycle },
  { value: 'IconShieldCheck', label: 'Garantili', icon: IconShieldCheck },
  { value: 'IconGift', label: 'Hediye', icon: IconGift }
];

const getIconComponent = (iconName) => {
  const found = availableIcons.find(i => i.value === iconName);
  return found ? found.icon : IconCheck;
};

export default function AdminAttributes() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAttribute, setEditingAttribute] = useState(null);
  const queryClient = useQueryClient();

  const form = useForm({
    initialValues: {
      name: '',
      description: '',
      icon: 'IconCheck',
      color: '#8B4513',
      type: 'badge',
      order: 0,
      isActive: true
    }
  });

  // Özellikleri getir
  const { data: attributes, isLoading } = useQuery({
    queryKey: ['admin', 'attributes'],
    queryFn: async () => {
      const res = await api.get('/product-attributes/admin');
      return res.data?.attributes || [];
    }
  });

  // Özellik oluştur
  const createMutation = useMutation({
    mutationFn: (data) => api.post('/product-attributes', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'attributes']);
      notifications.show({
        title: 'Başarılı',
        message: 'Özellik oluşturuldu',
        color: 'green'
      });
      closeModal();
    },
    onError: (error) => {
      notifications.show({
        title: 'Hata',
        message: error.response?.data?.message || 'Özellik oluşturulamadı',
        color: 'red'
      });
    }
  });

  // Özellik güncelle
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/product-attributes/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'attributes']);
      notifications.show({
        title: 'Başarılı',
        message: 'Özellik güncellendi',
        color: 'green'
      });
      closeModal();
    },
    onError: (error) => {
      notifications.show({
        title: 'Hata',
        message: error.response?.data?.message || 'Özellik güncellenemedi',
        color: 'red'
      });
    }
  });

  // Özellik sil
  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/product-attributes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'attributes']);
      notifications.show({
        title: 'Başarılı',
        message: 'Özellik silindi',
        color: 'green'
      });
    },
    onError: (error) => {
      notifications.show({
        title: 'Hata',
        message: error.response?.data?.message || 'Özellik silinemedi',
        color: 'red'
      });
    }
  });

  const openModal = (attribute = null) => {
    if (attribute) {
      setEditingAttribute(attribute);
      form.setValues({
        name: attribute.name,
        description: attribute.description || '',
        icon: attribute.icon || 'IconCheck',
        color: attribute.color || '#8B4513',
        type: attribute.type || 'badge',
        order: attribute.order || 0,
        isActive: attribute.isActive
      });
    } else {
      setEditingAttribute(null);
      form.reset();
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingAttribute(null);
    form.reset();
  };

  const handleSubmit = (values) => {
    if (editingAttribute) {
      updateMutation.mutate({ id: editingAttribute._id, data: values });
    } else {
      createMutation.mutate(values);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Bu özelliği silmek istediğinize emin misiniz?')) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return (
      <Container size="xl" py="xl">
        <Group justify="center" py={100}>
          <Loader size="lg" color="orange" />
        </Group>
      </Container>
    );
  }

  return (
    <Container size="xl" py="xl">
      <Group justify="space-between" mb="xl">
        <Title order={2} style={{ fontFamily: 'Work Sans, sans-serif' }}>
          Ürün Özellikleri
        </Title>
        <Button
          leftSection={<IconPlus size={18} />}
          onClick={() => openModal()}
          style={{
            background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
            fontFamily: 'Work Sans, sans-serif'
          }}
        >
          Yeni Özellik
        </Button>
      </Group>

      <Paper p="md" radius="md" shadow="sm">
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Önizleme</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Özellik Adı</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Açıklama</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Tip</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Sıra</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Durum</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>İşlemler</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {attributes?.map((attr) => {
              const IconComp = getIconComponent(attr.icon);
              return (
                <Table.Tr key={attr._id}>
                  <Table.Td>
                    <Badge
                      leftSection={
                        <ThemeIcon size="xs" color={attr.color} variant="transparent">
                          <IconComp size={12} color={attr.color} />
                        </ThemeIcon>
                      }
                      variant="light"
                      color="gray"
                      style={{ 
                        color: attr.color,
                        borderColor: attr.color,
                        fontFamily: 'Work Sans, sans-serif'
                      }}
                    >
                      {attr.name}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text fw={500} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                      {attr.name}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed" lineClamp={1} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                      {attr.description || '-'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge size="sm" variant="outline" color="blue">
                      {attr.type === 'badge' ? 'Rozet' : attr.type === 'text' ? 'Yazı' : 'İkon'}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>{attr.order}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={attr.isActive ? 'green' : 'red'} variant="light">
                      {attr.isActive ? 'Aktif' : 'Pasif'}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      <ActionIcon
                        variant="light"
                        color="blue"
                        onClick={() => openModal(attr)}
                      >
                        <IconEdit size={16} />
                      </ActionIcon>
                      <ActionIcon
                        variant="light"
                        color="red"
                        onClick={() => handleDelete(attr._id)}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>

        {(!attributes || attributes.length === 0) && (
          <Text ta="center" py="xl" c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Henüz özellik eklenmemiş
          </Text>
        )}
      </Paper>

      {/* Özellik Modal */}
      <Modal
        opened={modalOpen}
        onClose={closeModal}
        title={
          <Text fw={600} style={{ fontFamily: 'Work Sans, sans-serif' }}>
            {editingAttribute ? 'Özellik Düzenle' : 'Yeni Özellik'}
          </Text>
        }
        size="md"
      >
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="md">
            <TextInput
              label="Özellik Adı"
              placeholder="Örn: El Yapımı, Yıkanabilir, 50 Yıllık..."
              required
              {...form.getInputProps('name')}
              styles={{
                label: { fontFamily: 'Work Sans, sans-serif' },
                input: { fontFamily: 'Work Sans, sans-serif' }
              }}
            />

            <Textarea
              label="Açıklama"
              placeholder="Bu özellik hakkında kısa açıklama"
              {...form.getInputProps('description')}
              styles={{
                label: { fontFamily: 'Work Sans, sans-serif' },
                input: { fontFamily: 'Work Sans, sans-serif' }
              }}
            />

            <Select
              label="İkon"
              data={availableIcons.map(i => ({ value: i.value, label: i.label }))}
              {...form.getInputProps('icon')}
              styles={{
                label: { fontFamily: 'Work Sans, sans-serif' },
                input: { fontFamily: 'Work Sans, sans-serif' }
              }}
            />

            <ColorInput
              label="Renk"
              {...form.getInputProps('color')}
              styles={{
                label: { fontFamily: 'Work Sans, sans-serif' },
                input: { fontFamily: 'Work Sans, sans-serif' }
              }}
            />

            <Select
              label="Gösterim Tipi"
              data={[
                { value: 'badge', label: 'Rozet (Badge)' },
                { value: 'text', label: 'Yazı' },
                { value: 'icon', label: 'Sadece İkon' }
              ]}
              {...form.getInputProps('type')}
              styles={{
                label: { fontFamily: 'Work Sans, sans-serif' },
                input: { fontFamily: 'Work Sans, sans-serif' }
              }}
            />

            <NumberInput
              label="Sıra"
              min={0}
              {...form.getInputProps('order')}
              styles={{
                label: { fontFamily: 'Work Sans, sans-serif' },
                input: { fontFamily: 'Work Sans, sans-serif' }
              }}
            />

            <Switch
              label="Aktif"
              {...form.getInputProps('isActive', { type: 'checkbox' })}
              styles={{
                label: { fontFamily: 'Work Sans, sans-serif' }
              }}
            />

            {/* Önizleme */}
            <Box p="md" style={{ background: '#f8f6f3', borderRadius: rem(8) }}>
              <Text size="sm" fw={500} mb="xs" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                Önizleme:
              </Text>
              <Badge
                leftSection={
                  <ThemeIcon size="xs" color={form.values.color} variant="transparent">
                    {(() => {
                      const IconComp = getIconComponent(form.values.icon);
                      return <IconComp size={12} color={form.values.color} />;
                    })()}
                  </ThemeIcon>
                }
                variant="light"
                color="gray"
                size="lg"
                style={{ 
                  color: form.values.color,
                  borderColor: form.values.color,
                  fontFamily: 'Work Sans, sans-serif'
                }}
              >
                {form.values.name || 'Özellik Adı'}
              </Badge>
            </Box>

            <Group justify="flex-end" mt="md">
              <Button variant="outline" onClick={closeModal}>
                İptal
              </Button>
              <Button
                type="submit"
                loading={createMutation.isPending || updateMutation.isPending}
                style={{
                  background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
                  fontFamily: 'Work Sans, sans-serif'
                }}
              >
                {editingAttribute ? 'Güncelle' : 'Oluştur'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Container>
  );
}
