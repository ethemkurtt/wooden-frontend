import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Title,
  Text,
  Paper,
  TextInput,
  Textarea,
  NumberInput,
  Select,
  Switch,
  Button,
  Group,
  Stack,
  Grid,
  Image,
  ActionIcon,
  FileInput,
  Box,
  Skeleton,
  MultiSelect,
  Badge,
  ThemeIcon,
  Checkbox,
  SimpleGrid,
  Divider
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconUpload, IconX, IconArrowLeft, IconTags, IconCheck } from '@tabler/icons-react';
import api from '../../api/axios';

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);

  const form = useForm({
    initialValues: {
      name: '',
      description: '',
      price: 0,
      salePrice: '',
      category: '',
      stock: 0,
      sku: '',
      brand: '',
      isActive: true,
      featured: false,
      isNew: true,
      productAttributes: []
    },
    validate: {
      name: (value) => (value.length >= 2 ? null : 'Ürün adı gerekli'),
      description: (value) => (value.length >= 10 ? null : 'Açıklama en az 10 karakter olmalı'),
      price: (value) => (value > 0 ? null : 'Fiyat gerekli'),
      category: (value) => (value ? null : 'Kategori seçin'),
      stock: (value) => (value >= 0 ? null : 'Stok 0 veya daha fazla olmalı')
    }
  });

  const { data: categories } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: async () => {
      const res = await api.get('/admin/categories');
      return res.data || [];
    }
  });

  // Ürün özellikleri
  const { data: productAttributes } = useQuery({
    queryKey: ['product-attributes'],
    queryFn: async () => {
      const res = await api.get('/product-attributes');
      return res.data?.attributes || [];
    }
  });

  const { data: product, isLoading } = useQuery({
    queryKey: ['admin', 'product', id],
    queryFn: async () => {
      const res = await api.get(`/admin/products/${id}`);
      return res.data;
    },
    enabled: isEdit
  });

  useEffect(() => {
    if (product) {
      form.setValues({
        name: product.name || '',
        description: product.description || '',
        price: product.price || 0,
        salePrice: product.salePrice || '',
        category: product.category?._id || '',
        stock: product.stock || 0,
        sku: product.sku || '',
        brand: product.brand || '',
        isActive: product.isActive ?? true,
        featured: product.featured ?? false,
        isNew: product.isNew ?? true,
        productAttributes: product.productAttributes?.map(a => a._id || a) || []
      });
      setImages(product.images || []);
    }
  }, [product]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (isEdit) {
        return api.put(`/admin/products/${id}`, data);
      }
      return api.post('/admin/products', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'products']);
      notifications.show({
        title: 'Başarılı',
        message: isEdit ? 'Ürün güncellendi' : 'Ürün oluşturuldu',
        color: 'green'
      });
      navigate('/admin/urunler');
    },
    onError: (error) => {
      notifications.show({
        title: 'Hata',
        message: error.response?.data?.message || 'İşlem başarısız',
        color: 'red'
      });
    }
  });

  const handleImageUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.post('/upload', formData);
      setImages([...images, res.data.url]);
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

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = (values) => {
    saveMutation.mutate({
      ...values,
      salePrice: values.salePrice || null,
      images,
      productAttributes: values.productAttributes
    });
  };

  // Özellik toggle
  const toggleAttribute = (attrId) => {
    const current = form.values.productAttributes || [];
    if (current.includes(attrId)) {
      form.setFieldValue('productAttributes', current.filter(id => id !== attrId));
    } else {
      form.setFieldValue('productAttributes', [...current, attrId]);
    }
  };

  if (isEdit && isLoading) {
    return (
      <Stack gap="lg">
        <Skeleton height={40} width={200} />
        <Skeleton height={400} />
      </Stack>
    );
  }

  return (
    <Stack gap="lg">
      <Group>
        <ActionIcon variant="subtle" onClick={() => navigate(-1)}>
          <IconArrowLeft size={20} />
        </ActionIcon>
        <Title order={2} style={{ fontFamily: 'Work Sans, sans-serif', fontWeight: 700 }}>
          {isEdit ? 'Ürünü Düzenle' : 'Yeni Ürün'}
        </Title>
      </Group>

      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Grid gutter="lg">
          <Grid.Col span={{ base: 12, md: 8 }}>
            <Stack gap="lg">
              <Paper p="lg" radius="md" withBorder>
                <Title order={4} mb="md">Temel Bilgiler</Title>
                <Stack gap="md">
                  <TextInput
                    label="Ürün Adı"
                    placeholder="Ürün adını girin"
                    {...form.getInputProps('name')}
                  />
                  <Textarea
                    label="Açıklama"
                    placeholder="Ürün açıklaması"
                    minRows={4}
                    {...form.getInputProps('description')}
                  />
                </Stack>
              </Paper>

              <Paper p="lg" radius="md" withBorder>
                <Title order={4} mb="md">Fiyat ve Stok</Title>
                <Grid>
                  <Grid.Col span={6}>
                    <NumberInput
                      label="Fiyat (₺)"
                      placeholder="0"
                      min={0}
                      decimalScale={2}
                      {...form.getInputProps('price')}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <NumberInput
                      label="İndirimli Fiyat (₺)"
                      placeholder="Opsiyonel"
                      min={0}
                      decimalScale={2}
                      {...form.getInputProps('salePrice')}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <NumberInput
                      label="Stok"
                      placeholder="0"
                      min={0}
                      {...form.getInputProps('stock')}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <TextInput
                      label="SKU"
                      placeholder="Opsiyonel"
                      {...form.getInputProps('sku')}
                    />
                  </Grid.Col>
                </Grid>
              </Paper>

              <Paper p="lg" radius="md" withBorder>
                <Title order={4} mb="md">Görseller</Title>
                <Group gap="md" mb="md">
                  {images.map((img, idx) => (
                    <Box key={idx} pos="relative">
                      <Image
                        src={img}
                        alt=""
                        w={100}
                        h={100}
                        radius="sm"
                        fit="cover"
                      />
                      <ActionIcon
                        pos="absolute"
                        top={-8}
                        right={-8}
                        size="sm"
                        color="red"
                        variant="filled"
                        radius="xl"
                        onClick={() => removeImage(idx)}
                      >
                        <IconX size={12} />
                      </ActionIcon>
                    </Box>
                  ))}
                </Group>
                <FileInput
                  placeholder="Görsel yükle"
                  accept="image/*"
                  leftSection={<IconUpload size={16} />}
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
                {uploading && <Text size="sm" c="dimmed" mt="xs">Yükleniyor...</Text>}
              </Paper>
            </Stack>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 4 }}>
            <Stack gap="lg">
              <Paper p="lg" radius="md" withBorder>
                <Title order={4} mb="md">Organizasyon</Title>
                <Stack gap="md">
                  <Select
                    label="Kategori"
                    placeholder="Kategori seçin"
                    data={categories?.map(c => ({ value: c._id, label: c.name })) || []}
                    searchable
                    {...form.getInputProps('category')}
                  />
                  <TextInput
                    label="Marka"
                    placeholder="Opsiyonel"
                    {...form.getInputProps('brand')}
                  />
                </Stack>
              </Paper>

              {/* Ürün Özellikleri */}
              <Paper p="lg" radius="md" withBorder>
                <Group gap="xs" mb="md">
                  <IconTags size={20} color="#8B4513" />
                  <Title order={4}>Ürün Özellikleri</Title>
                </Group>
                <Text size="sm" c="dimmed" mb="md">
                  Bu ürüne uygulanacak özellikleri seçin
                </Text>
                {productAttributes?.length > 0 ? (
                  <SimpleGrid cols={1} spacing="xs">
                    {productAttributes.map((attr) => {
                      const isSelected = form.values.productAttributes?.includes(attr._id);
                      return (
                        <Checkbox
                          key={attr._id}
                          checked={isSelected}
                          onChange={() => toggleAttribute(attr._id)}
                          label={
                            <Group gap="sm">
                              <Badge
                                variant={isSelected ? 'filled' : 'light'}
                                color={isSelected ? 'orange' : 'gray'}
                                leftSection={<IconCheck size={12} />}
                              >
                                {attr.name}
                              </Badge>
                              {attr.description && (
                                <Text size="xs" c="dimmed">{attr.description}</Text>
                              )}
                            </Group>
                          }
                          styles={{
                            input: { cursor: 'pointer' },
                            label: { cursor: 'pointer' }
                          }}
                        />
                      );
                    })}
                  </SimpleGrid>
                ) : (
                  <Text size="sm" c="dimmed" ta="center" py="md">
                    Henüz özellik tanımlanmamış. 
                    <br />
                    Admin {'>'} Ürün Özellikleri menüsünden ekleyebilirsiniz.
                  </Text>
                )}
              </Paper>

              <Paper p="lg" radius="md" withBorder>
                <Title order={4} mb="md">Durum</Title>
                <Stack gap="md">
                  <Switch
                    label="Aktif"
                    description="Ürün sitede görünsün"
                    {...form.getInputProps('isActive', { type: 'checkbox' })}
                  />
                  <Switch
                    label="Öne Çıkan"
                    description="Anasayfada göster"
                    {...form.getInputProps('featured', { type: 'checkbox' })}
                  />
                  <Switch
                    label="Yeni Ürün"
                    description="Yeni etiketi göster"
                    {...form.getInputProps('isNew', { type: 'checkbox' })}
                  />
                </Stack>
              </Paper>

              <Button 
                type="submit" 
                color="orange" 
                size="lg" 
                fullWidth
                loading={saveMutation.isPending}
              >
                {isEdit ? 'Güncelle' : 'Kaydet'}
              </Button>
            </Stack>
          </Grid.Col>
        </Grid>
      </form>
    </Stack>
  );
}
