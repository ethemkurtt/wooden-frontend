import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Container,
  Title,
  Paper,
  Group,
  Text,
  Button,
  TextInput,
  Textarea,
  Stack,
  Tabs,
  Loader,
  Divider,
  Badge
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import {
  IconSettings,
  IconPhone,
  IconBrandFacebook,
  IconHome,
  IconDeviceFloppy
} from '@tabler/icons-react';
import api from '../../api/axios';

export default function AdminSiteContent() {
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();

  // Site içeriklerini getir
  const { data: contents, isLoading } = useQuery({
    queryKey: ['admin', 'site-content'],
    queryFn: async () => {
      const res = await api.get('/site-content/admin/all');
      // Array'i key-value map'e dönüştür
      const map = {};
      (res.data?.contents || []).forEach(c => {
        map[c.key] = c.value;
      });
      return map;
    }
  });

  const form = useForm({
    initialValues: {
      site_name: '',
      site_description: '',
      contact_email: '',
      contact_phone: '',
      contact_address: '',
      social_facebook: '',
      social_instagram: '',
      social_twitter: '',
      homepage_hero_title: '',
      homepage_hero_subtitle: '',
      footer_copyright: ''
    }
  });

  // Form değerlerini yükle
  useState(() => {
    if (contents) {
      form.setValues({
        site_name: contents.site_name || '',
        site_description: contents.site_description || '',
        contact_email: contents.contact_email || '',
        contact_phone: contents.contact_phone || '',
        contact_address: contents.contact_address || '',
        social_facebook: contents.social_facebook || '',
        social_instagram: contents.social_instagram || '',
        social_twitter: contents.social_twitter || '',
        homepage_hero_title: contents.homepage_hero_title || '',
        homepage_hero_subtitle: contents.homepage_hero_subtitle || '',
        footer_copyright: contents.footer_copyright || ''
      });
    }
  }, [contents]);

  // Kaydet
  const handleSave = async (values) => {
    setSaving(true);
    try {
      const updates = Object.entries(values).map(([key, value]) => ({ key, value }));
      await api.put('/site-content/admin/bulk', { contents: updates });
      queryClient.invalidateQueries(['admin', 'site-content']);
      notifications.show({ title: 'Başarılı', message: 'Ayarlar kaydedildi', color: 'green' });
    } catch (error) {
      notifications.show({ title: 'Hata', message: 'Ayarlar kaydedilemedi', color: 'red' });
    } finally {
      setSaving(false);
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
    <Container size="lg" py="xl">
      <Group justify="space-between" mb="xl">
        <Title order={2} style={{ fontFamily: 'Work Sans, sans-serif' }}>
          Site İçerik Yönetimi
        </Title>
        <Button
          leftSection={<IconDeviceFloppy size={18} />}
          onClick={() => handleSave(form.values)}
          loading={saving}
          style={{ background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)', fontFamily: 'Work Sans, sans-serif' }}
        >
          Tümünü Kaydet
        </Button>
      </Group>

      <form onSubmit={form.onSubmit(handleSave)}>
        <Tabs defaultValue="general">
          <Tabs.List mb="xl">
            <Tabs.Tab value="general" leftSection={<IconSettings size={16} />}>Genel</Tabs.Tab>
            <Tabs.Tab value="contact" leftSection={<IconPhone size={16} />}>İletişim</Tabs.Tab>
            <Tabs.Tab value="social" leftSection={<IconBrandFacebook size={16} />}>Sosyal Medya</Tabs.Tab>
            <Tabs.Tab value="homepage" leftSection={<IconHome size={16} />}>Anasayfa</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="general">
            <Paper p="xl" radius="md" shadow="sm">
              <Stack gap="md">
                <Title order={4} style={{ fontFamily: 'Work Sans, sans-serif' }}>Genel Ayarlar</Title>
                <TextInput
                  label="Site Adı"
                  placeholder="Wooden Costumes"
                  {...form.getInputProps('site_name')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <Textarea
                  label="Site Açıklaması"
                  placeholder="El yapımı ahşap aksesuarlar"
                  {...form.getInputProps('site_description')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <Divider my="md" />
                <TextInput
                  label="Footer Telif Hakkı Metni"
                  placeholder="© 2024 Wooden Costumes. Tüm hakları saklıdır."
                  {...form.getInputProps('footer_copyright')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </Stack>
            </Paper>
          </Tabs.Panel>

          <Tabs.Panel value="contact">
            <Paper p="xl" radius="md" shadow="sm">
              <Stack gap="md">
                <Title order={4} style={{ fontFamily: 'Work Sans, sans-serif' }}>İletişim Bilgileri</Title>
                <TextInput
                  label="E-posta"
                  placeholder="info@woodencostumes.com"
                  {...form.getInputProps('contact_email')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <TextInput
                  label="Telefon"
                  placeholder="+90 555 123 45 67"
                  {...form.getInputProps('contact_phone')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <Textarea
                  label="Adres"
                  placeholder="İstanbul, Türkiye"
                  {...form.getInputProps('contact_address')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </Stack>
            </Paper>
          </Tabs.Panel>

          <Tabs.Panel value="social">
            <Paper p="xl" radius="md" shadow="sm">
              <Stack gap="md">
                <Title order={4} style={{ fontFamily: 'Work Sans, sans-serif' }}>Sosyal Medya Linkleri</Title>
                <TextInput
                  label="Facebook"
                  placeholder="https://facebook.com/woodencostumes"
                  {...form.getInputProps('social_facebook')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <TextInput
                  label="Instagram"
                  placeholder="https://instagram.com/woodencostumes"
                  {...form.getInputProps('social_instagram')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <TextInput
                  label="Twitter"
                  placeholder="https://twitter.com/woodencostumes"
                  {...form.getInputProps('social_twitter')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </Stack>
            </Paper>
          </Tabs.Panel>

          <Tabs.Panel value="homepage">
            <Paper p="xl" radius="md" shadow="sm">
              <Stack gap="md">
                <Title order={4} style={{ fontFamily: 'Work Sans, sans-serif' }}>Anasayfa İçerikleri</Title>
                <TextInput
                  label="Hero Başlık"
                  placeholder="El Yapımı Ahşap Aksesuarlar"
                  {...form.getInputProps('homepage_hero_title')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
                <Textarea
                  label="Hero Alt Başlık"
                  placeholder="Doğanın güzelliğini tarzınıza yansıtın"
                  {...form.getInputProps('homepage_hero_subtitle')}
                  styles={{ label: { fontFamily: 'Work Sans, sans-serif' }, input: { fontFamily: 'Work Sans, sans-serif' } }}
                />
              </Stack>
            </Paper>
          </Tabs.Panel>
        </Tabs>
      </form>
    </Container>
  );
}
