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
  Image,
  FileInput,
  MultiSelect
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
  IconEye,
  IconUpload,
  IconArticle
} from '@tabler/icons-react';
import api from '../../api/axios';

const blogCategories = [
  { value: 'haberler', label: 'Haberler' },
  { value: 'rehber', label: 'Rehberler' },
  { value: 'ipuclari', label: 'İpuçları' },
  { value: 'urun-tanitim', label: 'Ürün Tanıtım' },
  { value: 'diger', label: 'Diğer' }
];

const statusOptions = [
  { value: 'draft', label: 'Taslak' },
  { value: 'published', label: 'Yayınlandı' },
  { value: 'archived', label: 'Arşivlendi' }
];

export default function AdminBlog() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();

  const form = useForm({
    initialValues: {
      title: '',
      content: '',
      excerpt: '',
      featuredImage: '',
      category: 'diger',
      tags: [],
      status: 'draft',
      metaTitle: '',
      metaDescription: '',
      isActive: true,
      isFeatured: false
    }
  });

  const editor = useEditor({
    extensions: [StarterKit, Link],
    content: form.values.content,
    onUpdate: ({ editor }) => {
      form.setFieldValue('content', editor.getHTML());
    }
  });

  // Blog yazılarını getir
  const { data: posts, isLoading } = useQuery({
    queryKey: ['admin', 'blog'],
    queryFn: async () => {
      const res = await api.get('/blog/admin/all');
      return res.data?.posts || [];
    }
  });

  // Yazı oluştur
  const createMutation = useMutation({
    mutationFn: (data) => api.post('/blog/admin', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'blog']);
      notifications.show({ title: 'Başarılı', message: 'Yazı oluşturuldu', color: 'green' });
      closeModal();
    },
    onError: (error) => {
      notifications.show({ title: 'Hata', message: error.response?.data?.message || 'Yazı oluşturulamadı', color: 'red' });
    }
  });

  // Yazı güncelle
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/blog/admin/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'blog']);
      notifications.show({ title: 'Başarılı', message: 'Yazı güncellendi', color: 'green' });
      closeModal();
    }
  });

  // Yazı sil
  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/blog/admin/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'blog']);
      notifications.show({ title: 'Başarılı', message: 'Yazı silindi', color: 'green' });
    }
  });

  const handleImageUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.post('/upload', formData);
      form.setFieldValue('featuredImage', res.data.url);
    } catch (error) {
      notifications.show({ title: 'Hata', message: 'Görsel yüklenemedi', color: 'red' });
    } finally {
      setUploading(false);
    }
  };

  const openModal = (post = null) => {
    if (post) {
      setEditingPost(post);
      form.setValues({
        title: post.title,
        content: post.content,
        excerpt: post.excerpt || '',
        featuredImage: post.featuredImage || '',
        category: post.category,
        tags: post.tags || [],
        status: post.status,
        metaTitle: post.metaTitle || '',
        metaDescription: post.metaDescription || '',
        isActive: post.isActive,
        isFeatured: post.isFeatured
      });
      editor?.commands.setContent(post.content);
    } else {
      setEditingPost(null);
      form.reset();
      editor?.commands.setContent('');
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingPost(null);
    form.reset();
    editor?.commands.setContent('');
  };

  const handleSubmit = (values) => {
    if (editingPost) {
      updateMutation.mutate({ id: editingPost._id, data: values });
    } else {
      createMutation.mutate(values);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published': return 'green';
      case 'draft': return 'yellow';
      case 'archived': return 'gray';
      default: return 'gray';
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
          Blog Yönetimi
        </Title>
        <Button
          leftSection={<IconPlus size={18} />}
          onClick={() => openModal()}
          style={{ background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)', fontFamily: 'Work Sans, sans-serif' }}
        >
          Yeni Yazı
        </Button>
      </Group>

      <Paper p="md" radius="md" shadow="sm">
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Görsel</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Başlık</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Kategori</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Durum</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Görüntülenme</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>Tarih</Table.Th>
              <Table.Th style={{ fontFamily: 'Work Sans, sans-serif' }}>İşlemler</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {posts?.map((post) => (
              <Table.Tr key={post._id}>
                <Table.Td>
                  {post.featuredImage ? (
                    <Image src={post.featuredImage} alt="" w={60} h={40} radius="sm" fit="cover" />
                  ) : (
                    <Box w={60} h={40} bg="gray.2" style={{ borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <IconArticle size={20} color="gray" />
                    </Box>
                  )}
                </Table.Td>
                <Table.Td>
                  <Stack gap={2}>
                    <Text fw={500} style={{ fontFamily: 'Work Sans, sans-serif' }} lineClamp={1}>{post.title}</Text>
                    {post.isFeatured && <Badge size="xs" color="orange">Öne Çıkan</Badge>}
                  </Stack>
                </Table.Td>
                <Table.Td>
                  <Badge variant="light" color="blue">
                    {blogCategories.find(c => c.value === post.category)?.label || post.category}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Badge color={getStatusColor(post.status)} variant="light">
                    {statusOptions.find(s => s.value === post.status)?.label || post.status}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Text size="sm">{post.views || 0}</Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" c="dimmed">
                    {new Date(post.createdAt).toLocaleDateString('tr-TR')}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <ActionIcon variant="light" color="gray" component="a" href={`/blog/${post.slug}`} target="_blank">
                      <IconEye size={16} />
                    </ActionIcon>
                    <ActionIcon variant="light" color="blue" onClick={() => openModal(post)}>
                      <IconEdit size={16} />
                    </ActionIcon>
                    <ActionIcon variant="light" color="red" onClick={() => {
                      if (window.confirm('Bu yazıyı silmek istediğinize emin misiniz?')) {
                        deleteMutation.mutate(post._id);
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

        {(!posts || posts.length === 0) && (
          <Text ta="center" py="xl" c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Henüz blog yazısı eklenmemiş
          </Text>
        )}
      </Paper>

      {/* Blog Yazısı Modal */}
      <Modal
        opened={modalOpen}
        onClose={closeModal}
        title={<Text fw={600} style={{ fontFamily: 'Work Sans, sans-serif' }}>{editingPost ? 'Yazı Düzenle' : 'Yeni Yazı'}</Text>}
        size="xl"
      >
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Tabs defaultValue="content">
            <Tabs.List mb="md">
              <Tabs.Tab value="content">İçerik</Tabs.Tab>
              <Tabs.Tab value="media">Medya</Tabs.Tab>
              <Tabs.Tab value="seo">SEO</Tabs.Tab>
              <Tabs.Tab value="settings">Ayarlar</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="content">
              <Stack gap="md">
                <TextInput
                  label="Yazı Başlığı"
                  placeholder="Blog yazısı başlığı"
                  required
                  {...form.getInputProps('title')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <Group grow>
                  <Select
                    label="Kategori"
                    data={blogCategories}
                    {...form.getInputProps('category')}
                    styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                  />
                  <Select
                    label="Durum"
                    data={statusOptions}
                    {...form.getInputProps('status')}
                    styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                  />
                </Group>
                <Textarea
                  label="Özet"
                  placeholder="Yazının kısa özeti"
                  {...form.getInputProps('excerpt')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <Box>
                  <Text size="sm" fw={500} mb="xs" style={{ fontFamily: 'Work Sans, sans-serif' }}>Yazı İçeriği</Text>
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

            <Tabs.Panel value="media">
              <Stack gap="md">
                <FileInput
                  label="Kapak Görseli"
                  placeholder="Görsel yükle"
                  accept="image/*"
                  leftSection={<IconUpload size={16} />}
                  onChange={handleImageUpload}
                  disabled={uploading}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                {form.values.featuredImage && (
                  <Image src={form.values.featuredImage} alt="" maw={300} radius="md" />
                )}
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
                  label="Yazı Aktif"
                  {...form.getInputProps('isActive', { type: 'checkbox' })}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <Switch
                  label="Öne Çıkan Yazı"
                  {...form.getInputProps('isFeatured', { type: 'checkbox' })}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' } }}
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
              {editingPost ? 'Güncelle' : 'Oluştur'}
            </Button>
          </Group>
        </form>
      </Modal>
    </Container>
  );
}
