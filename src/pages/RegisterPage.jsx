import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  Alert,
  Checkbox,
  Image,
  rem
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { 
  IconMail, 
  IconLock, 
  IconUser, 
  IconAlertCircle,
  IconArrowRight,
  IconCheck
} from '@tabler/icons-react';
import { useAuthStore } from '../store/authStore';

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { register } = useAuthStore();

  const form = useForm({
    initialValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      terms: false
    },
    validate: {
      name: (value) => (value.length >= 2 ? null : 'İsim en az 2 karakter olmalı'),
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Geçerli bir email girin'),
      password: (value) => (value.length >= 6 ? null : 'Şifre en az 6 karakter olmalı'),
      confirmPassword: (value, values) => (value === values.password ? null : 'Şifreler eşleşmiyor'),
      terms: (value) => (value ? null : 'Kullanım koşullarını kabul etmelisiniz')
    }
  });

  const handleSubmit = async (values) => {
    setLoading(true);
    setError('');
    try {
      const result = await register(values.name, values.email, values.password);
      if (result.success) {
        navigate('/');
      } else {
        setError(result.message || 'Kayıt başarısız');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Kayıt başarısız');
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
              Üye olun ve ayrıcalıklı fırsatlardan yararlanın!
            </Text>

            {/* Benefits */}
            <Stack mt={50} gap="md">
              {[
                'Özel İndirimler ve Kampanyalar',
                'Sipariş Takibi',
                'Favori Listenizi Oluşturun'
              ].map((feature, index) => (
                <motion.div
                  key={feature}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.15 }}
                >
                  <Group gap="sm">
                    <Box
                      w={24}
                      h={24}
                      style={{
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <IconCheck size={14} color="white" />
                    </Box>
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
          minHeight: '100vh',
          overflowY: 'auto'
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

          <Box mb={30}>
            <Title
              order={1}
              size={32}
              mb="xs"
              style={{
                fontFamily: 'Work Sans, sans-serif',
                fontWeight: 700,
                color: '#2d1605'
              }}
            >
              Hesap Oluşturun
            </Title>
            <Text c="dimmed" size="md" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Hemen üye olun ve alışverişe başlayın
            </Text>
          </Box>

          <Paper
            p={30}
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
              <Stack gap="md">
                <TextInput
                  label="Ad Soyad"
                  placeholder="Adınız Soyadınız"
                  size="md"
                  leftSection={<IconUser size={18} stroke={1.5} />}
                  styles={{
                    label: { 
                      fontFamily: 'Work Sans, sans-serif', 
                      fontWeight: 600,
                      marginBottom: 6,
                      color: '#4a2408'
                    },
                    input: {
                      fontFamily: 'Work Sans, sans-serif',
                      borderColor: 'rgba(139, 69, 19, 0.2)'
                    }
                  }}
                  {...form.getInputProps('name')}
                />

                <TextInput
                  label="E-posta Adresi"
                  placeholder="ornek@email.com"
                  size="md"
                  leftSection={<IconMail size={18} stroke={1.5} />}
                  styles={{
                    label: { 
                      fontFamily: 'Work Sans, sans-serif', 
                      fontWeight: 600,
                      marginBottom: 6,
                      color: '#4a2408'
                    },
                    input: {
                      fontFamily: 'Work Sans, sans-serif',
                      borderColor: 'rgba(139, 69, 19, 0.2)'
                    }
                  }}
                  {...form.getInputProps('email')}
                />

                <PasswordInput
                  label="Şifre"
                  placeholder="En az 6 karakter"
                  size="md"
                  leftSection={<IconLock size={18} stroke={1.5} />}
                  styles={{
                    label: { 
                      fontFamily: 'Work Sans, sans-serif', 
                      fontWeight: 600,
                      marginBottom: 6,
                      color: '#4a2408'
                    },
                    input: {
                      fontFamily: 'Work Sans, sans-serif',
                      borderColor: 'rgba(139, 69, 19, 0.2)'
                    }
                  }}
                  {...form.getInputProps('password')}
                />

                <PasswordInput
                  label="Şifre Tekrar"
                  placeholder="Şifrenizi tekrar girin"
                  size="md"
                  leftSection={<IconLock size={18} stroke={1.5} />}
                  styles={{
                    label: { 
                      fontFamily: 'Work Sans, sans-serif', 
                      fontWeight: 600,
                      marginBottom: 6,
                      color: '#4a2408'
                    },
                    input: {
                      fontFamily: 'Work Sans, sans-serif',
                      borderColor: 'rgba(139, 69, 19, 0.2)'
                    }
                  }}
                  {...form.getInputProps('confirmPassword')}
                />

                <Checkbox
                  label={
                    <Text size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                      <Anchor component={Link} to="/kullanim-kosullari" style={{ color: '#8B4513' }}>
                        Kullanım koşullarını
                      </Anchor>
                      {' '}ve{' '}
                      <Anchor component={Link} to="/gizlilik-politikasi" style={{ color: '#8B4513' }}>
                        gizlilik politikasını
                      </Anchor>
                      {' '}kabul ediyorum
                    </Text>
                  }
                  color="orange.8"
                  {...form.getInputProps('terms', { type: 'checkbox' })}
                />

                <Button
                  type="submit"
                  fullWidth
                  loading={loading}
                  size="lg"
                  mt="sm"
                  rightSection={!loading && <IconArrowRight size={18} />}
                  styles={{
                    root: {
                      background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
                      fontFamily: 'Work Sans, sans-serif',
                      fontWeight: 600,
                      fontSize: rem(16),
                      height: rem(50),
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #6B3410 0%, #8B4513 100%)',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 8px 25px rgba(139, 69, 19, 0.35)'
                      }
                    }
                  }}
                >
                  Kayıt Ol
                </Button>
              </Stack>
            </form>
          </Paper>

          {/* Login Link */}
          <Text ta="center" mt={25} style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Zaten hesabınız var mı?{' '}
            <Anchor
              component={Link}
              to="/giris"
              fw={600}
              style={{
                color: '#8B4513',
                textDecoration: 'none'
              }}
            >
              Giriş Yapın
            </Anchor>
          </Text>
        </motion.div>
      </Box>
    </Box>
  );
}
