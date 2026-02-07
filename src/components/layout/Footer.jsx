import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Container,
  Grid,
  Text,
  Group,
  Stack,
  TextInput,
  Button,
  ActionIcon,
  Divider,
  Box,
  Anchor,
  Image
} from '@mantine/core';
import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandTwitter,
  IconBrandPinterest,
  IconMapPin,
  IconPhone,
  IconMail,
  IconSend,
  IconBrandWhatsapp
} from '@tabler/icons-react';

const quickLinks = [
  { label: 'Tüm Ürünler', path: '/urunler' },
  { label: 'Blog', path: '/blog' },
  { label: 'Hakkımızda', path: '/sayfa/hakkimizda' },
  { label: 'İletişim', path: '/sayfa/iletisim' }
];

const customerService = [
  { label: 'Hesabım', path: '/hesabim' },
  { label: 'Sipariş Takibi', path: '/siparislerim' },
  { label: 'İade Politikası', path: '/sayfa/iade-politikasi' },
  { label: 'Kargo Bilgileri', path: '/sayfa/kargo-bilgileri' },
  { label: 'SSS', path: '/sayfa/sss' }
];

export default function Footer() {
  return (
    <Box 
      component="footer" 
      mt="xl"
      style={{
        backgroundImage: 'url(/ahsapbg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <Box
        style={{
          background: 'linear-gradient(180deg, rgba(45, 22, 5, 0.92) 0%, rgba(30, 15, 3, 0.96) 100%)',
          backdropFilter: 'blur(8px)'
        }}
      >
        <Container size="xl" py={70}>
          <Grid gutter={50}>
            {/* Brand Column */}
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Stack gap="lg">
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Image
                    src="/logo.png"
                    alt="Wooden Costumes"
                    h={70}
                    w="auto"
                    fit="contain"
                  />
                </motion.div>
                <Text 
                  size="xl" 
                  fw={700}
                  c="white"
                  style={{ 
                    fontFamily: 'Work Sans, sans-serif',
                    letterSpacing: '2px'
                  }}
                >
                  Wooden Costumes
                </Text>
                <Text size="sm" c="rgba(255,255,255,0.75)" lh={1.8} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                  El yapımı ahşap aksesuarlar ile tarzınıza doğallık katın. 
                  Her parça benzersiz, her detay özenle işlenmiş.
                </Text>
                <Group gap="sm">
                  {[IconBrandFacebook, IconBrandInstagram, IconBrandTwitter, IconBrandPinterest, IconBrandWhatsapp].map((Icon, index) => (
                    <motion.div
                      key={index}
                      whileHover={{ scale: 1.2, y: -3 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <ActionIcon 
                        variant="subtle" 
                        size="lg" 
                        radius="xl"
                        styles={{
                          root: {
                            color: 'rgba(255,255,255,0.7)',
                            '&:hover': {
                              backgroundColor: 'rgba(255,255,255,0.1)',
                              color: '#D2691E'
                            }
                          }
                        }}
                      >
                        <Icon size={22} />
                      </ActionIcon>
                    </motion.div>
                  ))}
                </Group>
              </Stack>
            </Grid.Col>

            {/* Quick Links */}
            <Grid.Col span={{ base: 6, sm: 3, md: 2 }}>
              <Stack gap="md">
                <Text 
                  fw={700} 
                  size="lg" 
                  c="white"
                  style={{ fontFamily: 'Work Sans, sans-serif' }}
                >
                  Hızlı Linkler
                </Text>
                {quickLinks.map((link, index) => (
                  <motion.div
                    key={link.path}
                    whileHover={{ x: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Anchor
                      component={Link}
                      to={link.path}
                      c="rgba(255,255,255,0.75)"
                      size="sm"
                      underline="never"
                      style={{ 
                        fontFamily: 'Work Sans, sans-serif',
                        transition: 'color 0.2s'
                      }}
                    >
                      {link.label}
                    </Anchor>
                  </motion.div>
                ))}
              </Stack>
            </Grid.Col>

            {/* Customer Service */}
            <Grid.Col span={{ base: 6, sm: 3, md: 2 }}>
              <Stack gap="md">
                <Text 
                  fw={700} 
                  size="lg" 
                  c="white"
                  style={{ fontFamily: 'Work Sans, sans-serif' }}
                >
                  Müşteri Hizmetleri
                </Text>
                {customerService.map((link) => (
                  <motion.div
                    key={link.path}
                    whileHover={{ x: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Anchor
                      component={Link}
                      to={link.path}
                      c="rgba(255,255,255,0.75)"
                      size="sm"
                      underline="never"
                      style={{ fontFamily: 'Work Sans, sans-serif' }}
                    >
                      {link.label}
                    </Anchor>
                  </motion.div>
                ))}
              </Stack>
            </Grid.Col>

            {/* Contact & Newsletter */}
            <Grid.Col span={{ base: 12, sm: 6, md: 5 }}>
              <Stack gap="md">
                <Text 
                  fw={700} 
                  size="lg" 
                  c="white"
                  style={{ fontFamily: 'Work Sans, sans-serif' }}
                >
                  İletişim
                </Text>
                <Stack gap="sm">
                  <Group gap="sm">
                    <IconMapPin size={18} color="rgba(255,255,255,0.7)" />
                    <Text size="sm" c="rgba(255,255,255,0.75)" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                      İstanbul, Türkiye
                    </Text>
                  </Group>
                  <Group gap="sm">
                    <IconPhone size={18} color="rgba(255,255,255,0.7)" />
                    <Anchor 
                      href="tel:+905551234567" 
                      c="rgba(255,255,255,0.75)" 
                      size="sm" 
                      underline="hover"
                      style={{ fontFamily: 'Work Sans, sans-serif' }}
                    >
                      +90 555 123 45 67
                    </Anchor>
                  </Group>
                  <Group gap="sm">
                    <IconMail size={18} color="rgba(255,255,255,0.7)" />
                    <Anchor 
                      href="mailto:info@woodencostumes.com" 
                      c="rgba(255,255,255,0.75)" 
                      size="sm" 
                      underline="hover"
                      style={{ fontFamily: 'Work Sans, sans-serif' }}
                    >
                      info@woodencostumes.com
                    </Anchor>
                  </Group>
                </Stack>

                <Divider color="rgba(255,255,255,0.15)" my="sm" />

                <Text fw={700} c="white" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                  Bültene Abone Ol
                </Text>
                <Text size="xs" c="rgba(255,255,255,0.6)" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                  Yeni ürünler ve özel kampanyalardan ilk siz haberdar olun
                </Text>
                <Group gap="xs">
                  <TextInput
                    placeholder="E-posta adresiniz"
                    style={{ flex: 1 }}
                    size="md"
                    styles={{
                      input: {
                        backgroundColor: 'rgba(255,255,255,0.1)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        color: 'white',
                        borderRadius: '30px',
                        fontFamily: 'Work Sans, sans-serif',
                        '&::placeholder': {
                          color: 'rgba(255,255,255,0.5)'
                        },
                        '&:focus': {
                          borderColor: '#D2691E'
                        }
                      }
                    }}
                  />
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      color="orange" 
                      radius="xl"
                      size="md"
                      styles={{
                        root: {
                          background: 'linear-gradient(135deg, #D2691E, #8B4513)'
                        }
                      }}
                    >
                      <IconSend size={20} />
                    </Button>
                  </motion.div>
                </Group>
              </Stack>
            </Grid.Col>
          </Grid>
        </Container>

        {/* Bottom Bar */}
        <Box style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <Container size="xl" py="md">
            <Group justify="space-between" wrap="wrap">
              <Text size="xs" c="rgba(255,255,255,0.5)" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                © 2024 Wooden Costumes. Tüm hakları saklıdır.
              </Text>
              <Group gap="lg">
                <Anchor 
                  component={Link} 
                  to="/sayfa/gizlilik-politikasi" 
                  c="rgba(255,255,255,0.5)" 
                  size="xs" 
                  underline="hover"
                  style={{ fontFamily: 'Work Sans, sans-serif' }}
                >
                  Gizlilik Politikası
                </Anchor>
                <Anchor 
                  component={Link} 
                  to="/sayfa/kullanim-kosullari" 
                  c="rgba(255,255,255,0.5)" 
                  size="xs" 
                  underline="hover"
                  style={{ fontFamily: 'Work Sans, sans-serif' }}
                >
                  Kullanım Koşulları
                </Anchor>
              </Group>
            </Group>
          </Container>
        </Box>
      </Box>
    </Box>
  );
}
