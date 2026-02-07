import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Title,
  Text,
  Paper,
  Stack,
  TextInput,
  Textarea,
  Switch,
  Button,
  Group,
  SimpleGrid,
  Box,
  Divider,
  rem,
  FileInput,
  Image,
  Tabs,
  ColorInput
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconUpload, IconSettings, IconPalette, IconMail, IconBrandFacebook, IconBrandInstagram, IconBrandTwitter } from '@tabler/icons-react';
import api from '../../api/axios';

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('general');
  const queryClient = useQueryClient();

  const generalForm = useForm({
    initialValues: {
      siteName: 'Wooden Costumes',
      siteDescription: 'El Yapımı Ahşap Aksesuarlar',
      email: 'info@woodencostumes.com',
      phone: '+90 555 123 45 67',
      address: 'İstanbul, Türkiye',
      footerText: '© 2024 Wooden Costumes. Tüm hakları saklıdır.',
      freeShippingMinimum: 500
    }
  });

  const socialForm = useForm({
    initialValues: {
      facebook: '',
      instagram: '',
      twitter: '',
      youtube: '',
      whatsapp: ''
    }
  });

  const seoForm = useForm({
    initialValues: {
      metaTitle: 'Wooden Costumes - El Yapımı Ahşap Aksesuarlar',
      metaDescription: 'Benzersiz el yapımı ahşap aksesuarlar, antika koleksiyon parçaları ve dekoratif ürünler.',
      metaKeywords: 'ahşap, aksesuar, el yapımı, antika, koleksiyon, dekoratif'
    }
  });

  const handleSaveGeneral = (values) => {
    notifications.show({
      title: 'Başarılı',
      message: 'Genel ayarlar kaydedildi',
      color: 'green'
    });
  };

  const handleSaveSocial = (values) => {
    notifications.show({
      title: 'Başarılı',
      message: 'Sosyal medya ayarları kaydedildi',
      color: 'green'
    });
  };

  const handleSaveSeo = (values) => {
    notifications.show({
      title: 'Başarılı',
      message: 'SEO ayarları kaydedildi',
      color: 'green'
    });
  };

  return (
    <Stack gap="lg">
      <Box>
        <Title order={2} style={{ fontFamily: 'Work Sans, sans-serif', fontWeight: 700 }}>
          Site Ayarları
        </Title>
        <Text c="dimmed" size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
          Sitenizin genel ayarlarını buradan yönetebilirsiniz
        </Text>
      </Box>

      <Tabs value={activeTab} onChange={setActiveTab} color="orange">
        <Tabs.List>
          <Tabs.Tab 
            value="general" 
            leftSection={<IconSettings size={16} />}
            style={{ fontFamily: 'Work Sans, sans-serif' }}
          >
            Genel
          </Tabs.Tab>
          <Tabs.Tab 
            value="social" 
            leftSection={<IconBrandFacebook size={16} />}
            style={{ fontFamily: 'Work Sans, sans-serif' }}
          >
            Sosyal Medya
          </Tabs.Tab>
          <Tabs.Tab 
            value="seo" 
            leftSection={<IconMail size={16} />}
            style={{ fontFamily: 'Work Sans, sans-serif' }}
          >
            SEO
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="general" pt="lg">
          <Paper p="lg" radius="md" withBorder>
            <form onSubmit={generalForm.onSubmit(handleSaveGeneral)}>
              <Stack gap="lg">
                <SimpleGrid cols={{ base: 1, md: 2 }}>
                  <TextInput
                    label="Site Adı"
                    placeholder="Site adını girin"
                    {...generalForm.getInputProps('siteName')}
                    styles={{
                      label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                      input: { fontFamily: 'Work Sans, sans-serif' }
                    }}
                  />
                  <TextInput
                    label="E-posta"
                    placeholder="İletişim e-postası"
                    {...generalForm.getInputProps('email')}
                    styles={{
                      label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                      input: { fontFamily: 'Work Sans, sans-serif' }
                    }}
                  />
                </SimpleGrid>

                <Textarea
                  label="Site Açıklaması"
                  placeholder="Kısa bir açıklama"
                  minRows={3}
                  {...generalForm.getInputProps('siteDescription')}
                  styles={{
                    label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                    input: { fontFamily: 'Work Sans, sans-serif' }
                  }}
                />

                <SimpleGrid cols={{ base: 1, md: 2 }}>
                  <TextInput
                    label="Telefon"
                    placeholder="+90 555 123 45 67"
                    {...generalForm.getInputProps('phone')}
                    styles={{
                      label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                      input: { fontFamily: 'Work Sans, sans-serif' }
                    }}
                  />
                  <TextInput
                    label="Adres"
                    placeholder="Adres"
                    {...generalForm.getInputProps('address')}
                    styles={{
                      label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                      input: { fontFamily: 'Work Sans, sans-serif' }
                    }}
                  />
                </SimpleGrid>

                <Divider my="sm" />

                <TextInput
                  label="Ücretsiz Kargo Minimum Tutar (₺)"
                  placeholder="500"
                  type="number"
                  {...generalForm.getInputProps('freeShippingMinimum')}
                  styles={{
                    label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                    input: { fontFamily: 'Work Sans, sans-serif' }
                  }}
                />

                <TextInput
                  label="Footer Metni"
                  placeholder="Copyright metni"
                  {...generalForm.getInputProps('footerText')}
                  styles={{
                    label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                    input: { fontFamily: 'Work Sans, sans-serif' }
                  }}
                />

                <Group justify="flex-end">
                  <Button 
                    type="submit"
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
          </Paper>
        </Tabs.Panel>

        <Tabs.Panel value="social" pt="lg">
          <Paper p="lg" radius="md" withBorder>
            <form onSubmit={socialForm.onSubmit(handleSaveSocial)}>
              <Stack gap="lg">
                <TextInput
                  label="Facebook"
                  placeholder="https://facebook.com/..."
                  leftSection={<IconBrandFacebook size={16} />}
                  {...socialForm.getInputProps('facebook')}
                  styles={{
                    label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                    input: { fontFamily: 'Work Sans, sans-serif' }
                  }}
                />

                <TextInput
                  label="Instagram"
                  placeholder="https://instagram.com/..."
                  leftSection={<IconBrandInstagram size={16} />}
                  {...socialForm.getInputProps('instagram')}
                  styles={{
                    label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                    input: { fontFamily: 'Work Sans, sans-serif' }
                  }}
                />

                <TextInput
                  label="Twitter / X"
                  placeholder="https://twitter.com/..."
                  leftSection={<IconBrandTwitter size={16} />}
                  {...socialForm.getInputProps('twitter')}
                  styles={{
                    label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                    input: { fontFamily: 'Work Sans, sans-serif' }
                  }}
                />

                <TextInput
                  label="WhatsApp"
                  placeholder="+90 555 123 45 67"
                  {...socialForm.getInputProps('whatsapp')}
                  styles={{
                    label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                    input: { fontFamily: 'Work Sans, sans-serif' }
                  }}
                />

                <Group justify="flex-end">
                  <Button 
                    type="submit"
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
          </Paper>
        </Tabs.Panel>

        <Tabs.Panel value="seo" pt="lg">
          <Paper p="lg" radius="md" withBorder>
            <form onSubmit={seoForm.onSubmit(handleSaveSeo)}>
              <Stack gap="lg">
                <TextInput
                  label="Meta Başlık"
                  placeholder="Site başlığı (SEO)"
                  {...seoForm.getInputProps('metaTitle')}
                  styles={{
                    label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                    input: { fontFamily: 'Work Sans, sans-serif' }
                  }}
                />

                <Textarea
                  label="Meta Açıklama"
                  placeholder="Site açıklaması (SEO)"
                  minRows={3}
                  {...seoForm.getInputProps('metaDescription')}
                  styles={{
                    label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                    input: { fontFamily: 'Work Sans, sans-serif' }
                  }}
                />

                <TextInput
                  label="Anahtar Kelimeler"
                  placeholder="kelime1, kelime2, kelime3"
                  {...seoForm.getInputProps('metaKeywords')}
                  styles={{
                    label: { fontFamily: 'Work Sans, sans-serif', fontWeight: 500 },
                    input: { fontFamily: 'Work Sans, sans-serif' }
                  }}
                />

                <Text size="sm" c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                  Not: SEO ayarları site genelinde kullanılır. Her sayfa için ayrı SEO ayarları yapılabilir.
                </Text>

                <Group justify="flex-end">
                  <Button 
                    type="submit"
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
          </Paper>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
