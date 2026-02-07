import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Container,
  Paper,
  Title,
  Text,
  TextInput,
  PasswordInput,
  Button,
  Anchor,
  Stack,
  Box,
  Group,
  Alert,[plugin:vite:import-analysis] Failed to resolve import "@mantine/dates" from "src/pages/admin/AdminCampaigns.jsx". Does the file exist?

  Image,
  Checkbox,
  rem
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { 
  IconMail, 
  IconLock, 
  IconAlertCircle,
  IconArrowRight,
  IconBrandGoogle,
  IconBrandFacebook
} from '@tabler/icons-react';
import { useAuthStore } from '../store/authStore';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();

  const from = location.state?.from?.pathname || '/';

  const form = useForm({
    initialValues: {
      email: '',
      password: '',
      rememberMe: false
    },
    validate: {
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Geçerli bir email girin'),
      password: (value) => (value.length >= 6 ? null : 'Şifre en az 6 karakter olmalı')
    }
  });

  const handleSubmit = async (values) => {
    setLoading(true);
    setError('');
    try {
      const result = await login(values.email, values.password);
      if (result.success) {
        navigate(from, { replace: true });
      } else {
        setError(result.message || 'Giriş başarısız');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Giriş başarısız');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      style={{
        minHeight: '100vh',
        display: 'flex',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Sol Taraf - Görsel */}
      <Box
        visibleFrom="md"
        style={{
          flex: 1,
          backgroundImage: 'url(/ahsapbg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative'
        }}
      >
        <Box
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(135deg, rgba(45, 22, 5, 0.85) 0%, rgba(74, 36, 8, 0.75) 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: rem(60)
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            style={{ textAlign: 'center' }}
          >
            <Image
              src="/logo.png"
              alt="Wooden Costumes"
              h={140}
              w="auto"
              fit="contain"
              mb={40}
              style={{ filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.5))' }}
            />
            <Title
              order={1}
              c="white"
              size={42}
              mb="lg"
              style={{
                fontFamily: 'Work Sans, sans-serif',
                fontWeight: 700,
                letterSpacing: '2px'
              }}
            >
              Wooden Costumes
            </Title>
            <Text
              c="rgba(255,255,255,0.85)"
              size="xl"
              maw={400}
              style={{
                fontFamily: 'Work Sans, sans-serif',
                lineHeight: 1.7
              }}
            >
              El yapımı ahşap aksesuarlar ile tarzınıza doğallık katın. Her parça benzersiz, her detay özenle işlenmiş.
            </Text>

            {/* Features */}
            <Stack mt={50} gap="md">
              {[
                'Benzersiz El Yapımı Ürünler',
                'Güvenli Alışveriş',
                'Hızlı Teslimat'
              ].map((feature, index) => (
                <motion.div
                  key={feature}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.15 }}
                >
                  <Group gap="sm">
                    <Box
                      w={8}
                      h={8}
                      style={{
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #D2691E, #CD853F)'
                      }}
                    />
                    <Text c="rgba(255,255,255,0.9)" size="md" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                      {feature}
                    </Text>
                  </Group>
                </motion.div>
              ))}
            </Stack>
          </motion.div>
        </Box>
      </Box>

      {/* Sağ Taraf - Form */}
      <Box
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(180deg, #fdfbf9 0%, #f8f4ef 100%)',
          padding: rem(40),
          minHeight: '100vh'
        }}
      >
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          style={{ width: '100%', maxWidth: 440 }}
        >
          {/* Mobile Logo */}
          <Box hiddenFrom="md" ta="center" mb={30}>
            <Image
              src="/logo.png"
              alt="Wooden Costumes"
              h={80}
              w="auto"
              fit="contain"
              mx="auto"
            />
          </Box>

          <Box mb={40}>
            <Title
              order={1}
              size={36}
              mb="xs"
              style={{
                fontFamily: 'Work Sans, sans-serif',
                fontWeight: 700,
                color: '#2d1605'
              }}
            >
              Hoş Geldiniz
            </Title>
            <Text c="dimmed" size="md" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Hesabınıza giriş yaparak alışverişe başlayın
            </Text>
          </Box>

          <Paper
            p={35}
            radius="lg"
            style={{
              background: 'white',
              boxShadow: '0 20px 60px rgba(45, 22, 5, 0.1)',
              border: '1px solid rgba(139, 69, 19, 0.1)'
            }}
          >
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Alert 
                  icon={<IconAlertCircle size={18} />} 
                  color="red" 
                  mb="lg"
                  radius="md"
                  styles={{
                    message: { fontFamily: 'Work Sans, sans-serif' }
                  }}
                >
                  {error}
                </Alert>
              </motion.div>
            )}

            <form onSubmit={form.onSubmit(handleSubmit)}>
              <Stack gap="lg">
                <TextInput
                  label="E-posta Adresi"
                  placeholder="ornek@email.com"
                  size="md"
                  leftSection={<IconMail size={18} stroke={1.5} />}
                  styles={{
                    label: { 
                      fontFamily: 'Work Sans, sans-serif', 
                      fontWeight: 600,
                      marginBottom: 8,
                      color: '#4a2408'
                    },
                    input: {
                      fontFamily: 'Work Sans, sans-serif',
                      borderColor: 'rgba(139, 69, 19, 0.2)',
                      '&:focus': {
                        borderColor: '#8B4513'
                      }
                    }
                  }}
                  {...form.getInputProps('email')}
                />

                <PasswordInput
                  label="Şifre"
                  placeholder="••••••••"
                  size="md"
                  leftSection={<IconLock size={18} stroke={1.5} />}
                  styles={{
                    label: { 
                      fontFamily: 'Work Sans, sans-serif', 
                      fontWeight: 600,
                      marginBottom: 8,
                      color: '#4a2408'
                    },
                    input: {
                      fontFamily: 'Work Sans, sans-serif',
                      borderColor: 'rgba(139, 69, 19, 0.2)',
                      '&:focus': {
                        borderColor: '#8B4513'
                      }
                    }
                  }}
                  {...form.getInputProps('password')}
                />

                <Group justify="space-between">
                  <Checkbox
                    label="Beni hatırla"
                    size="sm"
                    color="orange.8"
                    styles={{
                      label: { 
                        fontFamily: 'Work Sans, sans-serif',
                        color: '#666'
                      }
                    }}
                    {...form.getInputProps('rememberMe', { type: 'checkbox' })}
                  />
                  <Anchor 
                    component={Link} 
                    to="/sifremi-unuttum" 
                    size="sm"
                    style={{
                      fontFamily: 'Work Sans, sans-serif',
                      color: '#8B4513',
                      fontWeight: 500
                    }}
                  >
                    Şifremi Unuttum
                  </Anchor>
                </Group>

                <Button
                  type="submit"
                  fullWidth
                  loading={loading}
                  size="lg"
                  mt="md"
                  rightSection={!loading && <IconArrowRight size={18} />}
                  styles={{
                    root: {
                      background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
                      fontFamily: 'Work Sans, sans-serif',
                      fontWeight: 600,
                      fontSize: rem(16),
                      height: rem(52),
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #6B3410 0%, #8B4513 100%)',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 8px 25px rgba(139, 69, 19, 0.35)'
                      }
                    }
                  }}
                >
                  Giriş Yap
                </Button>
              </Stack>
            </form>

            {/* Divider */}
            <Box my="xl" style={{ position: 'relative' }}>
              <Box style={{ 
                position: 'absolute', 
                top: '50%', 
                left: 0, 
                right: 0, 
                height: 1, 
                background: 'rgba(139, 69, 19, 0.15)' 
              }} />
              <Text
                size="sm"
                c="dimmed"
                ta="center"
                px="md"
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  background: 'white',
                  fontFamily: 'Work Sans, sans-serif',
                  left: '50%',
                  transform: 'translateX(-50%)'
                }}
              >
                veya şununla devam et
              </Text>
            </Box>

            {/* Social Login */}
            <Group grow>
              <Button
                variant="outline"
                leftSection={<IconBrandGoogle size={18} />}
                styles={{
                  root: {
                    fontFamily: 'Work Sans, sans-serif',
                    borderColor: 'rgba(139, 69, 19, 0.2)',
                    color: '#4a2408',
                    '&:hover': {
                      background: 'rgba(139, 69, 19, 0.05)',
                      borderColor: 'rgba(139, 69, 19, 0.4)'
                    }
                  }
                }}
              >
                Google
              </Button>
              <Button
                variant="outline"
                leftSection={<IconBrandFacebook size={18} />}
                styles={{
                  root: {
                    fontFamily: 'Work Sans, sans-serif',
                    borderColor: 'rgba(139, 69, 19, 0.2)',
                    color: '#4a2408',
                    '&:hover': {
                      background: 'rgba(139, 69, 19, 0.05)',
                      borderColor: 'rgba(139, 69, 19, 0.4)'
                    }
                  }
                }}
              >
                Facebook
              </Button>
            </Group>
          </Paper>

          {/* Register Link */}
          <Text ta="center" mt={30} style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Hesabınız yok mu?{' '}
            <Anchor
              component={Link}
              to="/kayit"
              fw={600}
              style={{
                color: '#8B4513',
                textDecoration: 'none',
                '&:hover': {
                  textDecoration: 'underline'
                }
              }}
            >
              Hemen Kayıt Olun
            </Anchor>
          </Text>
        </motion.div>
      </Box>
    </Box>
  );
}
