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
  Switch,
  Badge,
  Stack,
  Tabs,
  Box,
  Loader,
  NumberInput
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { RichTextEditor, Link } from '@mantine/tiptap';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconFile,
  IconEye
} from '@tabler/icons-react';
import api from '../../api/axios';

const pageTypes = [
  { value: 'about', label: 'Hakkımızda' },
  { value: 'contact', label: 'İletişim' },
  { value: 'faq', label: 'SSS' },
  { value: 'privacy', label: 'Gizlilik Politikası' },
  { value: 'terms', label: 'Kullanım Koşulları' },
  { value: 'shipping', label: 'Kargo Bilgileri' },
  { value: 'returns', label: 'İade Politikası' },
  { value: 'custom', label: 'Özel Sayfa' }
];

export default function AdminPages() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPage, setEditingPage] = useState(null);
  const queryClient = useQueryClient();

  const form = useForm({
    initialValues: {
      title: '',
      content: '',
      excerpt: '',
      pageType: 'custom',
      metaTitle: '',
      metaDescription: '',
      isActive: true,
      showInMenu: false,
      menuOrder: 0
    }
  });

  const editor = useEditor({
    extensions: [StarterKit, Link],
    content: form.values.content,
    onUpdate: ({ editor }) => {
      form.setFieldValue('content', editor.getHTML());
    }
  });

  // Sayfaları getir
  const { data: pages, isLoading } = useQuery({
    queryKey: ['admin', 'pages'],
    queryFn: async () => {
      const res = await api.get('/pages/admin/all');
      return res.data?.pages || [];
    }
  });

  // Sayfa oluştur
  const createMutation = useMutation({
    mutationFn: (data) => api.post('/pages/admin', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'pages']);
      notifications.show({ title: 'Başarılı', message: 'Sayfa oluşturuldu', color: 'green' });
      closeModal();
    },
    onError: (error) => {
      notifications.show({ title: 'Hata', message: error.response?.data?.message || 'Sayfa oluşturulamadı', color: 'red' });
    }
  });

  // Sayfa güncelle
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/pages/admin/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'pages']);
      notifications.show({ title: 'Başarılı', message: 'Sayfa güncellendi', color: 'green' });
      closeModal();
    }
  });

  // Sayfa sil
  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/pages/admin/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'pages']);
      notifications.show({ title: 'Başarılı', message: 'Sayfa silindi', color: 'green' });
    }
  });

  const openModal = (page = null) => {
    if (page) {
      setEditingPage(page);
      form.setValues({
        title: page.title,
        content: page.content,
        excerpt: page.excerpt || '',
        pageType: page.pageType,
        metaTitle: page.metaTitle || '',
        metaDescription: page.metaDescription || '',
        isActive: page.isActive,
        showInMenu: page.showInMenu,
        menuOrder: page.menuOrder || 0
      });
      editor?.commands.setContent(page.content);
    } else {
      setEditingPage(null);
      form.reset();
      editor?.commands.setContent('');
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingPage(null);
    form.reset();
    editor?.commands.setContent('');
  };

  const handleSubmit = (values) => {
    if (editingPage) {
      updateMutation.mutate({ id: editingPage._id, data: values });
    } else {
      createMutation.mutate(values);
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
          Sayfa Yönetimi
        </Title>
        <Button
          leftSection={<IconPlus size={18} />}
          onClick={() => openModal()}
          style={{ background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)', fontFamily: 'Work Sans, sans-serif' }}
        >
          Yeni Sayfa
        </Button>
      </Group>

      <Paper p="md" radius="md" shadow="sm">
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Başlık</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Tip</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Slug</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Menüde</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Durum</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>İşlemler</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {pages?.map((page) => (
              <Table.Tr key={page._id}>
                <Table.Td>
                  <Group gap="sm">
                    <IconFile size={18} color="#8B4513" />
                    <Text fw={500} style={{ fontFamily: 'Work Sans, sans-serif' }}>{page.title}</Text>
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Badge variant="light" color="blue">
                    {pageTypes.find(t => t.value === page.pageType)?.label || page.pageType}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" c="dimmed">/{page.slug}</Text>
                </Table.Td>
                <Table.Td>
                  <Badge color={page.showInMenu ? 'green' : 'gray'} variant="light">
                    {page.showInMenu ? 'Evet' : 'Hayır'}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Badge color={page.isActive ? 'green' : 'red'} variant="light">
                    {page.isActive ? 'Aktif' : 'Pasif'}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <ActionIcon variant="light" color="gray" component="a" href={`/sayfa/${page.slug}`} target="_blank">
                      <IconEye size={16} />
                    </ActionIcon>
                    <ActionIcon variant="light" color="blue" onClick={() => openModal(page)}>
                      <IconEdit size={16} />
                    </ActionIcon>
                    <ActionIcon variant="light" color="red" onClick={() => {
                      if (window.confirm('Bu sayfayı silmek istediğinize emin misiniz?')) {
                        deleteMutation.mutate(page._id);
                      }
                    }}>
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>

        {(!pages || pages.length === 0) && (
          <Text ta="center" py="xl" c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Henüz sayfa eklenmemiş
          </Text>
        )}
      </Paper>

      {/* Sayfa Modal */}
      <Modal
        opened={modalOpen}
        onClose={closeModal}
        title={<Text fw={600} style={{ fontFamily: 'Work Sans, sans-serif' }}>{editingPage ? 'Sayfa Düzenle' : 'Yeni Sayfa'}</Text>}
        size="xl"
      >
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Tabs defaultValue="content">
            <Tabs.List mb="md">
              <Tabs.Tab value="content">İçerik</Tabs.Tab>
              <Tabs.Tab value="seo">SEO</Tabs.Tab>
              <Tabs.Tab value="settings">Ayarlar</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="content">
              <Stack gap="md">
                <TextInput
                  label="Sayfa Başlığı"
                  placeholder="Hakkımızda"
                  required
                  {...form.getInputProps('title')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <Select
                  label="Sayfa Tipi"
                  data={pageTypes}
                  {...form.getInputProps('pageType')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <Textarea
                  label="Kısa Açıklama"
                  placeholder="Sayfa hakkında kısa açıklama"
                  {...form.getInputProps('excerpt')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <Box>
                  <Text size="sm" fw={500} mb="xs" style={{ fontFamily: 'Work Sans, sans-serif' }}>Sayfa İçeriği</Text>
                  <RichTextEditor editor={editor}>
                    <RichTextEditor.Toolbar sticky stickyOffset={60}>
                      <RichTextEditor.ControlsGroup>
                        <RichTextEditor.Bold />
                        <RichTextEditor.Italic />
                        <RichTextEditor.Underline />
                      </RichTextEditor.ControlsGroup>
                      <RichTextEditor.ControlsGroup>
                        <RichTextEditor.H1 />
                        <RichTextEditor.H2 />
                        <RichTextEditor.H3 />
                      </RichTextEditor.ControlsGroup>
                      <RichTextEditor.ControlsGroup>
                        <RichTextEditor.BulletList />
                        <RichTextEditor.OrderedList />
                      </RichTextEditor.ControlsGroup>
                      <RichTextEditor.ControlsGroup>
                        <RichTextEditor.Link />
                        <RichTextEditor.Unlink />
                      </RichTextEditor.ControlsGroup>
                    </RichTextEditor.Toolbar>
                    <RichTextEditor.Content />
                  </RichTextEditor>
                </Box>
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value="seo">
              <Stack gap="md">
                <TextInput
                  label="Meta Başlık"
                  placeholder="SEO başlığı"
                  {...form.getInputProps('metaTitle')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <Textarea
                  label="Meta Açıklama"
                  placeholder="SEO açıklaması"
                  {...form.getInputProps('metaDescription')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value="settings">
              <Stack gap="md">
                <Switch
                  label="Sayfa Aktif"
                  {...form.getInputProps('isActive', { type: 'checkbox' })}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <Switch
                  label="Footer Menüsünde Göster"
                  {...form.getInputProps('showInMenu', { type: 'checkbox' })}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <NumberInput
                  label="Menü Sırası"
                  min={0}
                  {...form.getInputProps('menuOrder')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </Stack>
            </Tabs.Panel>
          </Tabs>

          <Group justify="flex-end" mt="xl">
            <Button variant="outline" onClick={closeModal}>İptal</Button>
            <Button
              type="submit"
              loading={createMutation.isPending || updateMutation.isPending}
              style={{ background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)', fontFamily: 'Work Sans, sans-serif' }}
            >
              {editingPage ? 'Güncelle' : 'Oluştur'}
            </Button>
          </Group>
        </form>
      </Modal>
    </Container>
  );
}
