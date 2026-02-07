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
  NumberInput,
  Switch,
  Badge,
  Stack,
  MultiSelect,
  Tabs,
  Box,
  Loader,
  rem,
  Grid,
  Card,
  ThemeIcon,
  Divider
} from '@mantine/core';
import { DateTimePicker } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconTag,
  IconPercentage,
  IconCash,
  IconTruck,
  IconShoppingCart,
  IconGift,
  IconCalendar,
  IconCopy
} from '@tabler/icons-react';
import api from '../../api/axios';

const campaignTypes = [
  { value: 'percentage', label: 'Yüzdelik İndirim', icon: IconPercentage, color: 'blue' },
  { value: 'fixed', label: 'Sabit Tutar İndirimi', icon: IconCash, color: 'green' },
  { value: 'buy_x_get_y', label: 'X Al Y Öde', icon: IconGift, color: 'violet' },
  { value: 'min_cart', label: 'Minimum Sepet', icon: IconShoppingCart, color: 'orange' },
  { value: 'free_shipping', label: 'Ücretsiz Kargo', icon: IconTruck, color: 'teal' }
];

const getCampaignTypeInfo = (type) => {
  return campaignTypes.find(t => t.value === type) || campaignTypes[0];
};

export default function AdminCampaigns() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const queryClient = useQueryClient();

  const form = useForm({
    initialValues: {
      name: '',
      description: '',
      type: 'percentage',
      discountValue: 10,
      buyQuantity: 2,
      getQuantity: 1,
      getDiscountPercent: 50,
      minCartAmount: 0,
      maxDiscount: null,
      scope: 'all',
      categories: [],
      products: [],
      code: '',
      usageLimit: null,
      perUserLimit: 1,
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 gün sonra
      priority: 0,
      combinable: false,
      isActive: true
    }
  });

  // Kampanyaları getir
  const { data: campaigns, isLoading } = useQuery({
    queryKey: ['admin', 'campaigns'],
    queryFn: async () => {
      const res = await api.get('/campaigns/admin');
      return res.data?.campaigns || [];
    }
  });

  // Kategorileri getir
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data?.categories || res.data || [];
    }
  });

  // Ürünleri getir
  const { data: products } = useQuery({
    queryKey: ['products', 'all'],
    queryFn: async () => {
      const res = await api.get('/products?limit=1000');
      return res.data?.products || [];
    }
  });

  // Kampanya oluştur
  const createMutation = useMutation({
    mutationFn: (data) => api.post('/campaigns', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'campaigns']);
      notifications.show({
        title: 'Başarılı',
        message: 'Kampanya oluşturuldu',
        color: 'green'
      });
      closeModal();
    },
    onError: (error) => {
      notifications.show({
        title: 'Hata',
        message: error.response?.data?.message || 'Kampanya oluşturulamadı',
        color: 'red'
      });
    }
  });

  // Kampanya güncelle
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/campaigns/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'campaigns']);
      notifications.show({
        title: 'Başarılı',
        message: 'Kampanya güncellendi',
        color: 'green'
      });
      closeModal();
    },
    onError: (error) => {
      notifications.show({
        title: 'Hata',
        message: error.response?.data?.message || 'Kampanya güncellenemedi',
        color: 'red'
      });
    }
  });

  // Kampanya sil
  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/campaigns/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'campaigns']);
      notifications.show({
        title: 'Başarılı',
        message: 'Kampanya silindi',
        color: 'green'
      });
    }
  });

  const openModal = (campaign = null) => {
    if (campaign) {
      setEditingCampaign(campaign);
      form.setValues({
        name: campaign.name,
        description: campaign.description || '',
        type: campaign.type,
        discountValue: campaign.discountValue,
        buyQuantity: campaign.buyQuantity || 2,
        getQuantity: campaign.getQuantity || 1,
        getDiscountPercent: campaign.getDiscountPercent || 50,
        minCartAmount: campaign.minCartAmount || 0,
        maxDiscount: campaign.maxDiscount,
        scope: campaign.scope || 'all',
        categories: campaign.categories?.map(c => c._id) || [],
        products: campaign.products?.map(p => p._id) || [],
        code: campaign.code || '',
        usageLimit: campaign.usageLimit,
        perUserLimit: campaign.perUserLimit || 1,
        startDate: new Date(campaign.startDate),
        endDate: new Date(campaign.endDate),
        priority: campaign.priority || 0,
        combinable: campaign.combinable || false,
        isActive: campaign.isActive
      });
    } else {
      setEditingCampaign(null);
      form.reset();
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingCampaign(null);
    form.reset();
  };

  const handleSubmit = (values) => {
    const data = {
      ...values,
      code: values.code ? values.code.toUpperCase() : undefined
    };
    
    if (editingCampaign) {
      updateMutation.mutate({ id: editingCampaign._id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Bu kampanyayı silmek istediğinize emin misiniz?')) {
      deleteMutation.mutate(id);
    }
  };

  const getCampaignStatus = (campaign) => {
    const now = new Date();
    const start = new Date(campaign.startDate);
    const end = new Date(campaign.endDate);
    
    if (!campaign.isActive) return { label: 'Pasif', color: 'gray' };
    if (now < start) return { label: 'Başlamadı', color: 'blue' };
    if (now > end) return { label: 'Bitti', color: 'red' };
    return { label: 'Aktif', color: 'green' };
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
          Kampanya Yönetimi
        </Title>
        <Button
          leftSection={<IconPlus size={18} />}
          onClick={() => openModal()}
          style={{
            background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
            fontFamily: 'Work Sans, sans-serif'
          }}
        >
          Yeni Kampanya
        </Button>
      </Group>

      {/* Kampanya Kartları */}
      <Grid>
        {campaigns?.map((campaign) => {
          const typeInfo = getCampaignTypeInfo(campaign.type);
          const status = getCampaignStatus(campaign);
          const IconComp = typeInfo.icon;
          
          return (
            <Grid.Col span={{ base: 12, sm: 6, md: 4 }} key={campaign._id}>
              <Card shadow="sm" p="lg" radius="md" withBorder>
                <Group justify="space-between" mb="xs">
                  <Group gap="sm">
                    <ThemeIcon size="lg" color={typeInfo.color} variant="light" radius="md">
                      <IconComp size={20} />
                    </ThemeIcon>
                    <div>
                      <Text fw={600} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                        {campaign.name}
                      </Text>
                      <Text size="xs" c="dimmed">{typeInfo.label}</Text>
                    </div>
                  </Group>
                  <Badge color={status.color} variant="light">
                    {status.label}
                  </Badge>
                </Group>

                {campaign.description && (
                  <Text size="sm" c="dimmed" mb="md" lineClamp={2} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    {campaign.description}
                  </Text>
                )}

                <Box mb="md">
                  {campaign.type === 'percentage' && (
                    <Text size="xl" fw={700} c={typeInfo.color} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                      %{campaign.discountValue} İndirim
                    </Text>
                  )}
                  {campaign.type === 'fixed' && (
                    <Text size="xl" fw={700} c={typeInfo.color} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                      {campaign.discountValue} TL İndirim
                    </Text>
                  )}
                  {campaign.type === 'buy_x_get_y' && (
                    <Text size="xl" fw={700} c={typeInfo.color} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                      {campaign.buyQuantity} Al {campaign.getQuantity}'e %{campaign.getDiscountPercent}
                    </Text>
                  )}
                  {campaign.type === 'min_cart' && (
                    <Text size="xl" fw={700} c={typeInfo.color} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                      {campaign.minCartAmount} TL Üzeri %{campaign.discountValue}
                    </Text>
                  )}
                  {campaign.type === 'free_shipping' && (
                    <Text size="xl" fw={700} c={typeInfo.color} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                      Ücretsiz Kargo
                    </Text>
                  )}
                </Box>

                {campaign.code && (
                  <Group gap="xs" mb="md">
                    <Badge variant="outline" color="dark" leftSection={<IconTag size={12} />}>
                      {campaign.code}
                    </Badge>
                    <ActionIcon 
                      size="xs" 
                      variant="subtle"
                      onClick={() => {
                        navigator.clipboard.writeText(campaign.code);
                        notifications.show({ message: 'Kod kopyalandı', color: 'green' });
                      }}
                    >
                      <IconCopy size={12} />
                    </ActionIcon>
                  </Group>
                )}

                <Group gap="xs" mb="md">
                  <IconCalendar size={14} color="gray" />
                  <Text size="xs" c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    {new Date(campaign.startDate).toLocaleDateString('tr-TR')} - {new Date(campaign.endDate).toLocaleDateString('tr-TR')}
                  </Text>
                </Group>

                <Divider mb="md" />

                <Group justify="flex-end" gap="xs">
                  <ActionIcon variant="light" color="blue" onClick={() => openModal(campaign)}>
                    <IconEdit size={16} />
                  </ActionIcon>
                  <ActionIcon variant="light" color="red" onClick={() => handleDelete(campaign._id)}>
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              </Card>
            </Grid.Col>
          );
        })}
      </Grid>

      {(!campaigns || campaigns.length === 0) && (
        <Paper p={60} ta="center" radius="md">
          <ThemeIcon size={60} variant="light" color="gray" radius="xl" mx="auto" mb="md">
            <IconTag size={30} />
          </ThemeIcon>
          <Text c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Henüz kampanya eklenmemiş
          </Text>
        </Paper>
      )}

      {/* Kampanya Modal */}
      <Modal
        opened={modalOpen}
        onClose={closeModal}
        title={
          <Text fw={600} style={{ fontFamily: 'Work Sans, sans-serif' }}>
            {editingCampaign ? 'Kampanya Düzenle' : 'Yeni Kampanya'}
          </Text>
        }
        size="lg"
      >
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Tabs defaultValue="general">
            <Tabs.List mb="md">
              <Tabs.Tab value="general" style={{ fontFamily: 'Work Sans, sans-serif' }}>Genel</Tabs.Tab>
              <Tabs.Tab value="conditions" style={{ fontFamily: 'Work Sans, sans-serif' }}>Koşullar</Tabs.Tab>
              <Tabs.Tab value="scope" style={{ fontFamily: 'Work Sans, sans-serif' }}>Kapsam</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="general">
              <Stack gap="md">
                <TextInput
                  label="Kampanya Adı"
                  placeholder="Örn: Yaz İndirimi"
                  required
                  {...form.getInputProps('name')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />

                <Textarea
                  label="Açıklama"
                  placeholder="Kampanya açıklaması"
                  {...form.getInputProps('description')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />

                <Select
                  label="Kampanya Tipi"
                  data={campaignTypes.map(t => ({ value: t.value, label: t.label }))}
                  required
                  {...form.getInputProps('type')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />

                {(form.values.type === 'percentage' || form.values.type === 'fixed' || form.values.type === 'min_cart') && (
                  <NumberInput
                    label={form.values.type === 'fixed' ? 'İndirim Tutarı (TL)' : 'İndirim Yüzdesi (%)'}
                    min={0}
                    max={form.values.type === 'percentage' ? 100 : undefined}
                    required
                    {...form.getInputProps('discountValue')}
                    styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                  />
                )}

                {form.values.type === 'buy_x_get_y' && (
                  <Grid>
                    <Grid.Col span={4}>
                      <NumberInput
                        label="Kaç Ürün Al"
                        min={1}
                        {...form.getInputProps('buyQuantity')}
                        styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                      />
                    </Grid.Col>
                    <Grid.Col span={4}>
                      <NumberInput
                        label="Kaç Ürüne İndirim"
                        min={1}
                        {...form.getInputProps('getQuantity')}
                        styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                      />
                    </Grid.Col>
                    <Grid.Col span={4}>
                      <NumberInput
                        label="İndirim %"
                        min={0}
                        max={100}
                        {...form.getInputProps('getDiscountPercent')}
                        styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                      />
                    </Grid.Col>
                  </Grid>
                )}

                <TextInput
                  label="Kampanya Kodu (Opsiyonel)"
                  placeholder="Örn: YAZ2024"
                  {...form.getInputProps('code')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif', textTransform: 'uppercase' } }}
                />

                <Grid>
                  <Grid.Col span={6}>
                    <DateTimePicker
                      label="Başlangıç Tarihi"
                      required
                      {...form.getInputProps('startDate')}
                      styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <DateTimePicker
                      label="Bitiş Tarihi"
                      required
                      {...form.getInputProps('endDate')}
                      styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                    />
                  </Grid.Col>
                </Grid>
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value="conditions">
              <Stack gap="md">
                {form.values.type === 'min_cart' && (
                  <NumberInput
                    label="Minimum Sepet Tutarı (TL)"
                    min={0}
                    {...form.getInputProps('minCartAmount')}
                    styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                  />
                )}

                {form.values.type === 'percentage' && (
                  <NumberInput
                    label="Maksimum İndirim Tutarı (TL) - Opsiyonel"
                    min={0}
                    {...form.getInputProps('maxDiscount')}
                    styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                  />
                )}

                <NumberInput
                  label="Toplam Kullanım Limiti (boş = sınırsız)"
                  min={0}
                  {...form.getInputProps('usageLimit')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />

                <NumberInput
                  label="Kullanıcı Başına Kullanım Limiti"
                  min={1}
                  {...form.getInputProps('perUserLimit')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />

                <NumberInput
                  label="Öncelik (yüksek = önce uygulanır)"
                  min={0}
                  {...form.getInputProps('priority')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />

                <Switch
                  label="Diğer kampanyalarla birleştirilebilir"
                  {...form.getInputProps('combinable', { type: 'checkbox' })}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' } }}
                />

                <Switch
                  label="Kampanya Aktif"
                  {...form.getInputProps('isActive', { type: 'checkbox' })}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value="scope">
              <Stack gap="md">
                <Select
                  label="Kampanya Kapsamı"
                  data={[
                    { value: 'all', label: 'Tüm Ürünler' },
                    { value: 'category', label: 'Seçili Kategoriler' },
                    { value: 'product', label: 'Seçili Ürünler' }
                  ]}
                  {...form.getInputProps('scope')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />

                {form.values.scope === 'category' && (
                  <MultiSelect
                    label="Kategoriler"
                    placeholder="Kategori seçin"
                    data={categories?.map(c => ({ value: c._id, label: c.name })) || []}
                    searchable
                    {...form.getInputProps('categories')}
                    styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                  />
                )}

                {form.values.scope === 'product' && (
                  <MultiSelect
                    label="Ürünler"
                    placeholder="Ürün seçin"
                    data={products?.map(p => ({ value: p._id, label: p.name })) || []}
                    searchable
                    {...form.getInputProps('products')}
                    styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                  />
                )}
              </Stack>
            </Tabs.Panel>
          </Tabs>

          <Group justify="flex-end" mt="xl">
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
              {editingCampaign ? 'Güncelle' : 'Oluştur'}
            </Button>
          </Group>
        </form>
      </Modal>
    </Container>
  );
}
