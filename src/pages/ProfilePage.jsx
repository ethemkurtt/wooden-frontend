import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  Stack,
  Paper,
  TextInput,
  PasswordInput,
  Tabs,
  Alert,
  Grid,
  Select,
  Checkbox,
  Modal,
  ActionIcon,
  Box,
  Badge,
  Divider,
  ThemeIcon,
  Radio,
  Textarea,
  rem
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import {
  IconUser,
  IconLock,
  IconAlertCircle,
  IconMapPin,
  IconFileInvoice,
  IconPlus,
  IconEdit,
  IconTrash,
  IconCheck,
  IconPhone,
  IconMail,
  IconId,
  IconCalendar,
  IconBuilding,
  IconHome
} from '@tabler/icons-react';
import { useAuthStore } from '../store/authStore';
import api from '../api/axios';

const cities = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Amasya', 'Ankara', 'Antalya', 'Artvin',
  'Aydın', 'Balıkesir', 'Bilecik', 'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa',
  'Çanakkale', 'Çankırı', 'Çorum', 'Denizli', 'Diyarbakır', 'Edirne', 'Elazığ', 'Erzincan',
  'Erzurum', 'Eskişehir', 'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkari', 'Hatay', 'Isparta',
  'Mersin', 'İstanbul', 'İzmir', 'Kars', 'Kastamonu', 'Kayseri', 'Kırklareli', 'Kırşehir',
  'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa', 'Kahramanmaraş', 'Mardin', 'Muğla',
  'Muş', 'Nevşehir', 'Niğde', 'Ordu', 'Rize', 'Sakarya', 'Samsun', 'Siirt', 'Sinop',
  'Sivas', 'Tekirdağ', 'Tokat', 'Trabzon', 'Tunceli', 'Şanlıurfa', 'Uşak', 'Van',
  'Yozgat', 'Zonguldak', 'Aksaray', 'Bayburt', 'Karaman', 'Kırıkkale', 'Batman', 'Şırnak',
  'Bartın', 'Ardahan', 'Iğdır', 'Yalova', 'Karabük', 'Kilis', 'Osmaniye', 'Düzce'
];

export default function ProfilePage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [billingModalOpen, setBillingModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [editingBilling, setEditingBilling] = useState(null);
  
  const { user, isAuthenticated, updateProfile, fetchUser } = useAuthStore();

  // Profil form
  const profileForm = useForm({
    initialValues: {
      name: user?.name || '',
      surname: user?.surname || '',
      email: user?.email || '',
      phone: user?.phone || '',
      tcNo: user?.tcNo || '',
      birthDate: user?.birthDate ? new Date(user.birthDate) : null,
      gender: user?.gender || ''
    },
    validate: {
      name: (value) => (value.length >= 2 ? null : 'İsim en az 2 karakter olmalı'),
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Geçerli bir email girin'),
      phone: (value) => (!value || /^[0-9]{10,11}$/.test(value.replace(/\s/g, '')) ? null : 'Geçerli bir telefon girin'),
      tcNo: (value) => (!value || /^[0-9]{11}$/.test(value) ? null : 'TC Kimlik No 11 haneli olmalı')
    }
  });

  // Şifre form
  const passwordForm = useForm({
    initialValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    },
    validate: {
      currentPassword: (value) => (value.length >= 6 ? null : 'Mevcut şifre gerekli'),
      newPassword: (value) => (value.length >= 6 ? null : 'Şifre en az 6 karakter olmalı'),
      confirmPassword: (value, values) => (value === values.newPassword ? null : 'Şifreler eşleşmiyor')
    }
  });

  // Adres form
  const addressForm = useForm({
    initialValues: {
      title: '',
      fullName: '',
      phone: '',
      city: '',
      district: '',
      neighborhood: '',
      address: '',
      postalCode: '',
      isDefault: false
    },
    validate: {
      title: (value) => (value ? null : 'Adres başlığı gerekli'),
      fullName: (value) => (value ? null : 'Ad soyad gerekli'),
      phone: (value) => (value ? null : 'Telefon gerekli'),
      city: (value) => (value ? null : 'Şehir seçin'),
      district: (value) => (value ? null : 'İlçe gerekli'),
      address: (value) => (value ? null : 'Adres gerekli')
    }
  });

  // Fatura adresi form
  const billingForm = useForm({
    initialValues: {
      type: 'individual',
      fullName: '',
      tcNo: '',
      companyName: '',
      taxOffice: '',
      taxNumber: '',
      phone: '',
      city: '',
      district: '',
      address: '',
      postalCode: '',
      sameAsDelivery: true,
      isDefault: false
    }
  });

  useEffect(() => {
    if (user) {
      profileForm.setValues({
        name: user.name || '',
        surname: user.surname || '',
        email: user.email || '',
        phone: user.phone || '',
        tcNo: user.tcNo || '',
        birthDate: user.birthDate ? new Date(user.birthDate) : null,
        gender: user.gender || ''
      });
    }
  }, [user]);

  if (!isAuthenticated) {
    return <Navigate to="/giris" replace />;
  }

  const handleProfileUpdate = async (values) => {
    setLoading(true);
    setError('');
    try {
      await api.put('/auth/profile', values);
      await fetchUser();
      notifications.show({
        title: 'Başarılı',
        message: 'Profil bilgileriniz güncellendi',
        color: 'green'
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Güncelleme başarısız');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (values) => {
    setLoading(true);
    setError('');
    try {
      await api.put('/auth/password', {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword
      });
      notifications.show({
        title: 'Başarılı',
        message: 'Şifreniz güncellendi',
        color: 'green'
      });
      passwordForm.reset();
    } catch (err) {
      setError(err.response?.data?.message || 'Şifre güncellenemedi');
    } finally {
      setLoading(false);
    }
  };

  // Adres işlemleri
  const handleSaveAddress = async (values) => {
    setLoading(true);
    try {
      if (editingAddress) {
        await api.put(`/auth/addresses/${editingAddress._id}`, values);
      } else {
        await api.post('/auth/addresses', values);
      }
      await fetchUser();
      notifications.show({
        title: 'Başarılı',
        message: editingAddress ? 'Adres güncellendi' : 'Adres eklendi',
        color: 'green'
      });
      setAddressModalOpen(false);
      setEditingAddress(null);
      addressForm.reset();
    } catch (err) {
      notifications.show({
        title: 'Hata',
        message: err.response?.data?.message || 'İşlem başarısız',
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Bu adresi silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/auth/addresses/${id}`);
      await fetchUser();
      notifications.show({ title: 'Başarılı', message: 'Adres silindi', color: 'green' });
    } catch (err) {
      notifications.show({ title: 'Hata', message: 'Adres silinemedi', color: 'red' });
    }
  };

  const openEditAddress = (address) => {
    setEditingAddress(address);
    addressForm.setValues({
      title: address.title,
      fullName: address.fullName,
      phone: address.phone,
      city: address.city,
      district: address.district,
      neighborhood: address.neighborhood || '',
      address: address.address,
      postalCode: address.postalCode || '',
      isDefault: address.isDefault
    });
    setAddressModalOpen(true);
  };

  // Fatura adresi işlemleri
  const handleSaveBilling = async (values) => {
    setLoading(true);
    try {
      if (editingBilling) {
        await api.put(`/auth/billing-addresses/${editingBilling._id}`, values);
      } else {
        await api.post('/auth/billing-addresses', values);
      }
      await fetchUser();
      notifications.show({
        title: 'Başarılı',
        message: editingBilling ? 'Fatura adresi güncellendi' : 'Fatura adresi eklendi',
        color: 'green'
      });
      setBillingModalOpen(false);
      setEditingBilling(null);
      billingForm.reset();
    } catch (err) {
      notifications.show({
        title: 'Hata',
        message: err.response?.data?.message || 'İşlem başarısız',
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box bg="#faf8f5" mih="100vh">
      {/* Hero */}
      <Box
        py={50}
        style={{
          background: 'linear-gradient(135deg, #2d1605 0%, #4a2408 100%)',
        }}
      >
        <Container size="lg">
          <Group gap="md">
            <ThemeIcon size={60} radius="xl" color="orange" variant="white">
              <IconUser size={30} />
            </ThemeIcon>
            <div>
              <Title order={1} c="white" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                Hesabım
              </Title>
              <Text c="rgba(255,255,255,0.7)" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                {user?.email}
              </Text>
            </div>
          </Group>
        </Container>
      </Box>

      <Container size="lg" py="xl">
        <Tabs defaultValue="profile" color="orange">
          <Tabs.List mb="xl">
            <Tabs.Tab value="profile" leftSection={<IconUser size={18} />} style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Kişisel Bilgiler
            </Tabs.Tab>
            <Tabs.Tab value="addresses" leftSection={<IconMapPin size={18} />} style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Adreslerim
            </Tabs.Tab>
            <Tabs.Tab value="billing" leftSection={<IconFileInvoice size={18} />} style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Fatura Adresleri
            </Tabs.Tab>
            <Tabs.Tab value="password" leftSection={<IconLock size={18} />} style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Şifre
            </Tabs.Tab>
          </Tabs.List>

          {/* Kişisel Bilgiler */}
          <Tabs.Panel value="profile">
            <Paper p="xl" radius="lg" shadow="sm">
              <Title order={3} mb="lg" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                Kişisel Bilgilerim
              </Title>
              
              {error && (
                <Alert icon={<IconAlertCircle size={16} />} color="red" mb="md">
                  {error}
                </Alert>
              )}

              <form onSubmit={profileForm.onSubmit(handleProfileUpdate)}>
                <Grid gutter="lg">
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <TextInput
                      label="Ad"
                      placeholder="Adınız"
                      leftSection={<IconUser size={18} />}
                      {...profileForm.getInputProps('name')}
                      styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <TextInput
                      label="Soyad"
                      placeholder="Soyadınız"
                      {...profileForm.getInputProps('surname')}
                      styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <TextInput
                      label="E-posta"
                      placeholder="ornek@email.com"
                      leftSection={<IconMail size={18} />}
                      {...profileForm.getInputProps('email')}
                      styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <TextInput
                      label="Telefon"
                      placeholder="5XX XXX XX XX"
                      leftSection={<IconPhone size={18} />}
                      {...profileForm.getInputProps('phone')}
                      styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <TextInput
                      label="TC Kimlik No"
                      placeholder="11 haneli TC Kimlik No"
                      leftSection={<IconId size={18} />}
                      maxLength={11}
                      {...profileForm.getInputProps('tcNo')}
                      styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <DateInput
                      label="Doğum Tarihi"
                      placeholder="Doğum tarihiniz"
                      leftSection={<IconCalendar size={18} />}
                      {...profileForm.getInputProps('birthDate')}
                      styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <Select
                      label="Cinsiyet"
                      placeholder="Seçiniz"
                      data={[
                        { value: 'male', label: 'Erkek' },
                        { value: 'female', label: 'Kadın' },
                        { value: 'other', label: 'Diğer' },
                        { value: 'prefer_not_to_say', label: 'Belirtmek İstemiyorum' }
                      ]}
                      {...profileForm.getInputProps('gender')}
                      styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                    />
                  </Grid.Col>
                </Grid>

                <Group justify="flex-end" mt="xl">
                  <Button 
                    type="submit" 
                    loading={loading}
                    style={{
                      background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
                      fontFamily: 'Work Sans, sans-serif'
                    }}
                  >
                    Bilgileri Kaydet
                  </Button>
                </Group>
              </form>
            </Paper>
          </Tabs.Panel>

          {/* Adreslerim */}
          <Tabs.Panel value="addresses">
            <Paper p="xl" radius="lg" shadow="sm">
              <Group justify="space-between" mb="lg">
                <Title order={3} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                  Teslimat Adreslerim
                </Title>
                <Button
                  leftSection={<IconPlus size={18} />}
                  onClick={() => {
                    setEditingAddress(null);
                    addressForm.reset();
                    setAddressModalOpen(true);
                  }}
                  style={{
                    background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
                    fontFamily: 'Work Sans, sans-serif'
                  }}
                >
                  Yeni Adres Ekle
                </Button>
              </Group>

              {user?.addresses?.length === 0 ? (
                <Paper p={60} ta="center" style={{ background: '#faf8f5' }} radius="md">
                  <ThemeIcon size={60} radius="xl" color="gray" variant="light" mx="auto" mb="md">
                    <IconMapPin size={30} />
                  </ThemeIcon>
                  <Text c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    Henüz adres eklenmemiş
                  </Text>
                </Paper>
              ) : (
                <Grid>
                  {user?.addresses?.map((address) => (
                    <Grid.Col span={{ base: 12, sm: 6 }} key={address._id}>
                      <Paper 
                        p="lg" 
                        radius="md" 
                        withBorder
                        style={{ 
                          borderColor: address.isDefault ? '#8B4513' : '#e9ecef',
                          borderWidth: address.isDefault ? 2 : 1
                        }}
                      >
                        <Group justify="space-between" mb="sm">
                          <Group gap="xs">
                            <ThemeIcon size="sm" color="orange" variant="light">
                              <IconHome size={14} />
                            </ThemeIcon>
                            <Text fw={600} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                              {address.title}
                            </Text>
                            {address.isDefault && (
                              <Badge size="xs" color="green" variant="light">Varsayılan</Badge>
                            )}
                          </Group>
                          <Group gap={4}>
                            <ActionIcon variant="light" color="blue" onClick={() => openEditAddress(address)}>
                              <IconEdit size={16} />
                            </ActionIcon>
                            <ActionIcon variant="light" color="red" onClick={() => handleDeleteAddress(address._id)}>
                              <IconTrash size={16} />
                            </ActionIcon>
                          </Group>
                        </Group>
                        <Stack gap={4}>
                          <Text size="sm" fw={500}>{address.fullName}</Text>
                          <Text size="sm" c="dimmed">{address.phone}</Text>
                          <Text size="sm" c="dimmed">
                            {address.address}
                          </Text>
                          <Text size="sm" c="dimmed">
                            {address.district}, {address.city}
                          </Text>
                        </Stack>
                      </Paper>
                    </Grid.Col>
                  ))}
                </Grid>
              )}
            </Paper>
          </Tabs.Panel>

          {/* Fatura Adresleri */}
          <Tabs.Panel value="billing">
            <Paper p="xl" radius="lg" shadow="sm">
              <Group justify="space-between" mb="lg">
                <Title order={3} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                  Fatura Adreslerim
                </Title>
                <Button
                  leftSection={<IconPlus size={18} />}
                  onClick={() => {
                    setEditingBilling(null);
                    billingForm.reset();
                    setBillingModalOpen(true);
                  }}
                  style={{
                    background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
                    fontFamily: 'Work Sans, sans-serif'
                  }}
                >
                  Yeni Fatura Adresi
                </Button>
              </Group>

              {user?.billingAddresses?.length === 0 ? (
                <Paper p={60} ta="center" style={{ background: '#faf8f5' }} radius="md">
                  <ThemeIcon size={60} radius="xl" color="gray" variant="light" mx="auto" mb="md">
                    <IconFileInvoice size={30} />
                  </ThemeIcon>
                  <Text c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    Henüz fatura adresi eklenmemiş
                  </Text>
                </Paper>
              ) : (
                <Grid>
                  {user?.billingAddresses?.map((billing) => (
                    <Grid.Col span={{ base: 12, sm: 6 }} key={billing._id}>
                      <Paper p="lg" radius="md" withBorder>
                        <Group justify="space-between" mb="sm">
                          <Group gap="xs">
                            <ThemeIcon size="sm" color="orange" variant="light">
                              {billing.type === 'corporate' ? <IconBuilding size={14} /> : <IconUser size={14} />}
                            </ThemeIcon>
                            <Badge size="sm" color={billing.type === 'corporate' ? 'blue' : 'green'} variant="light">
                              {billing.type === 'corporate' ? 'Kurumsal' : 'Bireysel'}
                            </Badge>
                            {billing.isDefault && (
                              <Badge size="xs" color="green" variant="light">Varsayılan</Badge>
                            )}
                          </Group>
                          <Group gap={4}>
                            <ActionIcon variant="light" color="blue">
                              <IconEdit size={16} />
                            </ActionIcon>
                            <ActionIcon variant="light" color="red">
                              <IconTrash size={16} />
                            </ActionIcon>
                          </Group>
                        </Group>
                        <Stack gap={4}>
                          {billing.type === 'corporate' ? (
                            <>
                              <Text size="sm" fw={500}>{billing.companyName}</Text>
                              <Text size="sm" c="dimmed">VD: {billing.taxOffice} - {billing.taxNumber}</Text>
                            </>
                          ) : (
                            <>
                              <Text size="sm" fw={500}>{billing.fullName}</Text>
                              <Text size="sm" c="dimmed">TC: {billing.tcNo}</Text>
                            </>
                          )}
                          <Text size="sm" c="dimmed">{billing.address}</Text>
                          <Text size="sm" c="dimmed">{billing.district}, {billing.city}</Text>
                        </Stack>
                      </Paper>
                    </Grid.Col>
                  ))}
                </Grid>
              )}
            </Paper>
          </Tabs.Panel>

          {/* Şifre */}
          <Tabs.Panel value="password">
            <Paper p="xl" radius="lg" shadow="sm">
              <Title order={3} mb="lg" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                Şifre Değiştir
              </Title>
              
              {error && (
                <Alert icon={<IconAlertCircle size={16} />} color="red" mb="md">
                  {error}
                </Alert>
              )}

              <form onSubmit={passwordForm.onSubmit(handlePasswordChange)}>
                <Stack gap="md" maw={400}>
                  <PasswordInput
                    label="Mevcut Şifre"
                    placeholder="Mevcut şifreniz"
                    {...passwordForm.getInputProps('currentPassword')}
                    styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                  />
                  <PasswordInput
                    label="Yeni Şifre"
                    placeholder="En az 6 karakter"
                    {...passwordForm.getInputProps('newPassword')}
                    styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                  />
                  <PasswordInput
                    label="Yeni Şifre Tekrar"
                    placeholder="Yeni şifrenizi tekrar girin"
                    {...passwordForm.getInputProps('confirmPassword')}
                    styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                  />
                  <Button 
                    type="submit" 
                    loading={loading}
                    style={{
                      background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
                      fontFamily: 'Work Sans, sans-serif'
                    }}
                  >
                    Şifreyi Güncelle
                  </Button>
                </Stack>
              </form>
            </Paper>
          </Tabs.Panel>
        </Tabs>
      </Container>

      {/* Adres Modal */}
      <Modal
        opened={addressModalOpen}
        onClose={() => {
          setAddressModalOpen(false);
          setEditingAddress(null);
          addressForm.reset();
        }}
        title={
          <Text fw={600} style={{ fontFamily: 'Work Sans, sans-serif' }}>
            {editingAddress ? 'Adresi Düzenle' : 'Yeni Adres Ekle'}
          </Text>
        }
        size="lg"
      >
        <form onSubmit={addressForm.onSubmit(handleSaveAddress)}>
          <Stack gap="md">
            <TextInput
              label="Adres Başlığı"
              placeholder="Örn: Ev, İş, Anne"
              required
              {...addressForm.getInputProps('title')}
              styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
            />
            <Grid>
              <Grid.Col span={6}>
                <TextInput
                  label="Ad Soyad"
                  placeholder="Alıcı adı soyadı"
                  required
                  {...addressForm.getInputProps('fullName')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Telefon"
                  placeholder="5XX XXX XX XX"
                  required
                  {...addressForm.getInputProps('phone')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </Grid.Col>
            </Grid>
            <Grid>
              <Grid.Col span={6}>
                <Select
                  label="Şehir"
                  placeholder="Şehir seçin"
                  data={cities.map(c => ({ value: c, label: c }))}
                  searchable
                  required
                  {...addressForm.getInputProps('city')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="İlçe"
                  placeholder="İlçe adı"
                  required
                  {...addressForm.getInputProps('district')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </Grid.Col>
            </Grid>
            <Grid>
              <Grid.Col span={8}>
                <TextInput
                  label="Mahalle"
                  placeholder="Mahalle adı (opsiyonel)"
                  {...addressForm.getInputProps('neighborhood')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <TextInput
                  label="Posta Kodu"
                  placeholder="34000"
                  {...addressForm.getInputProps('postalCode')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </Grid.Col>
            </Grid>
            <Textarea
              label="Açık Adres"
              placeholder="Sokak, cadde, bina no, daire no vb."
              required
              minRows={3}
              {...addressForm.getInputProps('address')}
              styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
            />
            <Checkbox
              label="Varsayılan adresim olarak kaydet"
              {...addressForm.getInputProps('isDefault', { type: 'checkbox' })}
              styles={{ label: { fontFamily: 'Work Sans, sans-serif' } }}
            />
            <Group justify="flex-end" mt="md">
              <Button variant="outline" onClick={() => setAddressModalOpen(false)}>
                İptal
              </Button>
              <Button
                type="submit"
                loading={loading}
                style={{
                  background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
                  fontFamily: 'Work Sans, sans-serif'
                }}
              >
                Kaydet
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      {/* Fatura Modal */}
      <Modal
        opened={billingModalOpen}
        onClose={() => {
          setBillingModalOpen(false);
          setEditingBilling(null);
          billingForm.reset();
        }}
        title={
          <Text fw={600} style={{ fontFamily: 'Work Sans, sans-serif' }}>
            {editingBilling ? 'Fatura Adresini Düzenle' : 'Yeni Fatura Adresi'}
          </Text>
        }
        size="lg"
      >
        <form onSubmit={billingForm.onSubmit(handleSaveBilling)}>
          <Stack gap="md">
            <Radio.Group
              label="Fatura Tipi"
              {...billingForm.getInputProps('type')}
            >
              <Group mt="xs">
                <Radio value="individual" label="Bireysel" />
                <Radio value="corporate" label="Kurumsal" />
              </Group>
            </Radio.Group>

            {billingForm.values.type === 'individual' ? (
              <>
                <TextInput
                  label="Ad Soyad"
                  placeholder="Fatura kesilecek kişi"
                  {...billingForm.getInputProps('fullName')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <TextInput
                  label="TC Kimlik No"
                  placeholder="11 haneli TC"
                  maxLength={11}
                  {...billingForm.getInputProps('tcNo')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </>
            ) : (
              <>
                <TextInput
                  label="Şirket Adı"
                  placeholder="Firma ünvanı"
                  {...billingForm.getInputProps('companyName')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <Grid>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Vergi Dairesi"
                      placeholder="Vergi dairesi adı"
                      {...billingForm.getInputProps('taxOffice')}
                      styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Vergi No"
                      placeholder="Vergi numarası"
                      {...billingForm.getInputProps('taxNumber')}
                      styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                    />
                  </Grid.Col>
                </Grid>
              </>
            )}

            <Checkbox
              label="Teslimat adresim ile aynı"
              {...billingForm.getInputProps('sameAsDelivery', { type: 'checkbox' })}
              styles={{ label: { fontFamily: 'Work Sans, sans-serif' } }}
            />

            {!billingForm.values.sameAsDelivery && (
              <>
                <Divider label="Fatura Adresi" labelPosition="center" />
                <Grid>
                  <Grid.Col span={6}>
                    <Select
                      label="Şehir"
                      placeholder="Şehir seçin"
                      data={cities.map(c => ({ value: c, label: c }))}
                      searchable
                      {...billingForm.getInputProps('city')}
                      styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <TextInput
                      label="İlçe"
                      placeholder="İlçe adı"
                      {...billingForm.getInputProps('district')}
                      styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                    />
                  </Grid.Col>
                </Grid>
                <Textarea
                  label="Adres"
                  placeholder="Açık adres"
                  minRows={2}
                  {...billingForm.getInputProps('address')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </>
            )}

            <Checkbox
              label="Varsayılan fatura adresim olarak kaydet"
              {...billingForm.getInputProps('isDefault', { type: 'checkbox' })}
              styles={{ label: { fontFamily: 'Work Sans, sans-serif' } }}
            />

            <Group justify="flex-end" mt="md">
              <Button variant="outline" onClick={() => setBillingModalOpen(false)}>
                İptal
              </Button>
              <Button
                type="submit"
                loading={loading}
                style={{
                  background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
                  fontFamily: 'Work Sans, sans-serif'
                }}
              >
                Kaydet
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Box>
  );
}
