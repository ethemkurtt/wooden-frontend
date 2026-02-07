import { useEffect, useState } from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import {
  AppShell,
  Group,
  Text,
  NavLink,
  Box,
  Avatar,
  Menu,
  UnstyledButton,
  Divider,
  Image,
  Loader,
  Center,
  rem
} from '@mantine/core';
import {
  IconDashboard,
  IconPackage,
  IconCategory,
  IconShoppingCart,
  IconUsers,
  IconPhoto,
  IconLogout,
  IconChevronDown,
  IconHome,
  IconSettings,
  IconMenu2,
  IconTags,
  IconDiscount,
  IconFile,
  IconArticle,
  IconFileText
} from '@tabler/icons-react';
import { useAuthStore } from '../../store/authStore';

const navItems = [
  { label: 'Dashboard', icon: IconDashboard, path: '/admin' },
  { label: 'Ürünler', icon: IconPackage, path: '/admin/urunler' },
  { label: 'Kategoriler', icon: IconCategory, path: '/admin/kategoriler' },
  { label: 'Ürün Özellikleri', icon: IconTags, path: '/admin/ozellikler' },
  { label: 'Kampanyalar', icon: IconDiscount, path: '/admin/kampanyalar' },
  { label: 'Siparişler', icon: IconShoppingCart, path: '/admin/siparisler' },
  { label: 'Bannerlar', icon: IconPhoto, path: '/admin/bannerlar' },
  { label: 'Sayfalar', icon: IconFile, path: '/admin/sayfalar' },
  { label: 'Blog', icon: IconArticle, path: '/admin/blog' },
  { label: 'Site İçerikleri', icon: IconFileText, path: '/admin/icerikler' },
  { label: 'Kullanıcılar', icon: IconUsers, path: '/admin/kullanicilar' },
  { label: 'Site Ayarları', icon: IconSettings, path: '/admin/ayarlar' }
];

export default function AdminLayout() {
  const location = useLocation();
  const { user, isAuthenticated, logout, fetchUser, _hasHydrated } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      // Hydration tamamlanana kadar bekle
      if (!_hasHydrated) return;
      
      const token = localStorage.getItem('token');
      
      if (token && !user) {
        try {
          await fetchUser();
        } catch (error) {
          console.error('Auth check failed:', error);
        }
      }
      
      setLoading(false);
    };
    
    checkAuth();
  }, [_hasHydrated, user, fetchUser]);

  // Hydration veya auth check bekle
  if (!_hasHydrated || loading) {
    return (
      <Center h="100vh" bg="#faf8f5">
        <Box ta="center">
          <Loader size="lg" color="orange" />
          <Text mt="md" c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Yükleniyor...
          </Text>
        </Box>
      </Center>
    );
  }

  // Auth check - token yoksa veya admin değilse yönlendir
  const token = localStorage.getItem('token');
  if (!token || !isAuthenticated || user?.role !== 'admin') {
    return <Navigate to="/giris" state={{ from: location, message: 'Admin girişi gerekli' }} replace />;
  }

  return (
    <AppShell
      header={{ height: 65 }}
      navbar={{ width: 260, breakpoint: 'sm' }}
      padding="lg"
      styles={{
        main: {
          background: '#f8f6f3'
        }
      }}
    >
      {/* Header */}
      <AppShell.Header
        style={{
          background: 'linear-gradient(135deg, #2d1605 0%, #4a2408 100%)',
          border: 'none'
        }}
      >
        <Group h="100%" px="xl" justify="space-between">
          <Group gap="md">
            <Image
              src="/logo.png"
              alt="Wooden Costumes"
              h={45}
              w="auto"
              fit="contain"
            />
            <Box visibleFrom="sm">
              <Text 
                fw={700} 
                size="lg" 
                c="white"
                style={{ fontFamily: 'Work Sans, sans-serif', letterSpacing: '1px' }}
              >
                Admin Panel
              </Text>
            </Box>
          </Group>

          <Group gap="lg">
            <UnstyledButton 
              component={Link} 
              to="/"
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.1)',
                transition: 'all 0.2s'
              }}
            >
              <Group gap={8}>
                <IconHome size={18} color="white" />
                <Text size="sm" c="white" fw={500} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                  Siteye Git
                </Text>
              </Group>
            </UnstyledButton>

            <Menu shadow="lg" width={220} position="bottom-end">
              <Menu.Target>
                <UnstyledButton
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.1)'
                  }}
                >
                  <Group gap="sm">
                    <Avatar 
                      color="orange" 
                      radius="xl" 
                      size="sm"
                      style={{ border: '2px solid rgba(255,255,255,0.3)' }}
                    >
                      {user?.name?.charAt(0)}
                    </Avatar>
                    <Box visibleFrom="sm">
                      <Text size="sm" fw={500} c="white" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                        {user?.name}
                      </Text>
                      <Text size="xs" c="rgba(255,255,255,0.6)">Admin</Text>
                    </Box>
                    <IconChevronDown size={14} color="white" />
                  </Group>
                </UnstyledButton>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Label style={{ fontFamily: 'Work Sans, sans-serif' }}>Hesap</Menu.Label>
                <Menu.Item 
                  leftSection={<IconLogout size={14} />}
                  color="red"
                  onClick={logout}
                  style={{ fontFamily: 'Work Sans, sans-serif' }}
                >
                  Çıkış Yap
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </AppShell.Header>

      {/* Navbar */}
      <AppShell.Navbar 
        p="md"
        style={{
          background: 'white',
          borderRight: '1px solid #eee'
        }}
      >
        <Box style={{ flex: 1 }}>
          <Text 
            size="xs" 
            c="dimmed" 
            tt="uppercase" 
            fw={600} 
            mb="sm" 
            px="sm"
            style={{ fontFamily: 'Work Sans, sans-serif', letterSpacing: '1px' }}
          >
            Menü
          </Text>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              component={Link}
              to={item.path}
              label={item.label}
              leftSection={<item.icon size={18} stroke={1.5} />}
              active={location.pathname === item.path || 
                (item.path !== '/admin' && location.pathname.startsWith(item.path))}
              color="orange"
              variant="light"
              mb={4}
              styles={{
                root: {
                  borderRadius: rem(8),
                  fontFamily: 'Work Sans, sans-serif',
                  fontWeight: 500
                },
                label: {
                  fontFamily: 'Work Sans, sans-serif'
                }
              }}
            />
          ))}
        </Box>
        
        <Divider my="md" />
        
        <Box px="sm">
          <Text size="xs" c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Wooden E-Ticaret
          </Text>
          <Text size="xs" c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            v1.0.0
          </Text>
        </Box>
      </AppShell.Navbar>

      {/* Main Content */}
      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
