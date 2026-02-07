import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import {
  Container,
  Group,
  Text,
  TextInput,
  ActionIcon,
  Menu,
  Badge,
  Drawer,
  Stack,
  Divider,
  Button,
  Box,
  Burger,
  UnstyledButton,
  Avatar,
  Image,
  HoverCard,
  SimpleGrid,
  ThemeIcon,
  rem,
  Paper,
  Collapse
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconSearch,
  IconShoppingCart,
  IconUser,
  IconHeart,
  IconLogout,
  IconPackage,
  IconSettings,
  IconChevronDown,
  IconChevronRight,
  IconFolder
} from '@tabler/icons-react';
import { useAuthStore } from '../../store/authStore';
import { useCart } from '../../store/cartStore';
import api from '../../api/axios';

export default function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const [opened, { toggle, close }] = useDisclosure(false);
  const [cartOpened, { open: openCart, close: closeCart }] = useDisclosure(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [expandedMobileCategory, setExpandedMobileCategory] = useState(null);
  
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { items, totalItems, totalPrice, removeFromCart, updateQuantity } = useCart();

  // Kategorileri API'den çek
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data?.categories || res.data || [];
    }
  });

  // Ana kategoriler (parent'ı olmayanlar ve showInMenu olanlar)
  const mainCategories = categoriesData
    ?.filter(cat => !cat.parent && cat.showInMenu)
    ?.sort((a, b) => (a.order || 0) - (b.order || 0)) || [];

  // Alt kategorileri getir
  const getChildCategories = (parentId) => {
    return categoriesData?.filter(cat => 
      (cat.parent?._id === parentId || cat.parent === parentId)
    ) || [];
  };

  // Scroll listener
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/urunler?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Dropdown menü içeriği - Minimal ve şık tasarım
  const CategoryDropdown = ({ category }) => {
    const children = getChildCategories(category._id);
    
    if (children.length === 0) {
      return null;
    }

    return (
      <Paper 
        p="md"
        shadow="lg"
        style={{
          background: 'white',
          borderRadius: rem(8),
          border: '1px solid #eee',
          minWidth: 200
        }}
      >
        <Stack gap={4}>
          {children.map((child) => (
            <UnstyledButton
              key={child._id}
              component={Link}
              to={`/kategori/${child.slug}`}
              py={8}
              px={12}
              style={{
                borderRadius: rem(6),
                transition: 'all 0.15s ease',
                display: 'block',
                width: '100%'
              }}
              className="dropdown-item"
            >
              <Text 
                size="sm"
                fw={500}
                c="#333"
                style={{ fontFamily: 'Work Sans, sans-serif' }}
              >
                {child.name}
              </Text>
            </UnstyledButton>
          ))}
          <Divider my={6} />
          <UnstyledButton
            component={Link}
            to={`/kategori/${category.slug}`}
            py={8}
            px={12}
            style={{
              borderRadius: rem(6),
              background: '#faf5f0'
            }}
          >
            <Text 
              size="sm" 
              fw={600} 
              c="#8B4513"
              style={{ fontFamily: 'Work Sans, sans-serif' }}
            >
              Tümünü Gör →
            </Text>
          </UnstyledButton>
        </Stack>
      </Paper>
    );
  };

  return (
    <>
      {/* Top Banner */}
      <Box 
        py={6}
        style={{
          background: 'linear-gradient(90deg, #2d1605 0%, #4a2408 50%, #2d1605 100%)'
        }}
      >
        <Container size="xl">
          <Text ta="center" c="white" size="sm" fw={600} style={{ letterSpacing: '1px', fontFamily: 'Work Sans, sans-serif' }}>
            ✨ El yapımı ahşap aksesuarlar - Ücretsiz kargo fırsatı! ✨
          </Text>
        </Container>
      </Box>

      {/* Main Header with Wood Background */}
      <Box 
        component="header" 
        style={{ 
          position: 'sticky', 
          top: 0, 
          zIndex: 100,
          backgroundImage: 'url(/ahsapbg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'repeat',
          boxShadow: isScrolled ? '0 4px 30px rgba(0,0,0,0.4)' : '0 2px 15px rgba(0,0,0,0.3)',
          transition: 'all 0.3s ease'
        }}
      >
        {/* Minimal overlay to keep text readable */}
        <Box
          style={{
            background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.2) 100%)'
          }}
        >
          <Container size="xl" py={4}>
            <Group justify="space-between" align="center">
              {/* Mobile Menu Button */}
              <Burger 
                opened={opened} 
                onClick={toggle} 
                hiddenFrom="sm" 
                size="sm" 
                color="white"
              />

              {/* Logo */}
              <UnstyledButton component={Link} to="/">
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Image
                    src="/logo.png"
                    alt="Wooden Costumes"
                    h={70}
                    w="auto"
                    fit="contain"
                    style={{
                      filter: 'drop-shadow(3px 4px 8px rgba(0,0,0,0.5))'
                    }}
                  />
                </motion.div>
              </UnstyledButton>

              {/* Search Bar - Desktop */}
              <Box 
                component="form" 
                onSubmit={handleSearch} 
                visibleFrom="md" 
                style={{ flex: 1, maxWidth: 420, margin: '0 40px' }}
              >
                <TextInput
                  placeholder="Ürün ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  size="md"
                  rightSection={
                    <ActionIcon variant="subtle" color="dark" type="submit" size="lg">
                      <IconSearch size={20} />
                    </ActionIcon>
                  }
                  styles={{
                    input: {
                      backgroundColor: 'rgba(255,255,255,0.95)',
                      border: 'none',
                      borderRadius: '30px',
                      paddingLeft: '24px',
                      fontSize: '15px',
                      fontFamily: 'Work Sans, sans-serif',
                      height: '48px',
                      '&:focus': {
                        boxShadow: '0 0 0 3px rgba(212, 165, 116, 0.5)'
                      }
                    }
                  }}
                />
              </Box>

              {/* Right Actions */}
              <Group gap="md">
                {isAuthenticated ? (
                  <Menu shadow="lg" width={220} position="bottom-end">
                    <Menu.Target>
                      <Button 
                        variant="subtle" 
                        color="white"
                        leftSection={
                          <Avatar size="sm" color="orange" radius="xl">
                            {user?.name?.charAt(0)}
                          </Avatar>
                        }
                        rightSection={<IconChevronDown size={14} />}
                        visibleFrom="sm"
                        styles={{ root: { color: 'white', fontFamily: 'Work Sans, sans-serif' } }}
                      >
                        {user?.name}
                      </Button>
                    </Menu.Target>
                    <Menu.Dropdown>
                      <Menu.Label style={{ fontFamily: 'Work Sans, sans-serif' }}>Hesabım</Menu.Label>
                      <Menu.Item 
                        leftSection={<IconUser size={14} />}
                        component={Link}
                        to="/hesabim"
                      >
                        Profilim
                      </Menu.Item>
                      <Menu.Item 
                        leftSection={<IconPackage size={14} />}
                        component={Link}
                        to="/siparislerim"
                      >
                        Siparişlerim
                      </Menu.Item>
                      <Menu.Item 
                        leftSection={<IconHeart size={14} />}
                        component={Link}
                        to="/favorilerim"
                      >
                        Favorilerim
                      </Menu.Item>
                      {user?.role === 'admin' && (
                        <>
                          <Menu.Divider />
                          <Menu.Item 
                            leftSection={<IconSettings size={14} />}
                            component={Link}
                            to="/admin"
                            color="orange"
                          >
                            Admin Panel
                          </Menu.Item>
                        </>
                      )}
                      <Menu.Divider />
                      <Menu.Item 
                        leftSection={<IconLogout size={14} />}
                        color="red"
                        onClick={handleLogout}
                      >
                        Çıkış Yap
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                ) : (
                  <Group gap="xs" visibleFrom="sm">
                    <Button 
                      variant="subtle" 
                      component={Link}
                      to="/giris"
                      size="sm"
                      styles={{ 
                        root: { 
                          color: 'white', 
                          fontFamily: 'Work Sans, sans-serif',
                          fontWeight: 500,
                          fontSize: '14px',
                          '&:hover': { backgroundColor: 'rgba(255,255,255,0.15)' } 
                        } 
                      }}
                    >
                      Giriş Yap
                    </Button>
                    <Button 
                      variant="filled" 
                      component={Link}
                      to="/kayit"
                      size="sm"
                      styles={{ 
                        root: { 
                          background: 'linear-gradient(135deg, #D2691E 0%, #CD853F 100%)',
                          fontFamily: 'Work Sans, sans-serif',
                          fontWeight: 600,
                          fontSize: '14px',
                          border: 'none',
                          '&:hover': { 
                            background: 'linear-gradient(135deg, #A0522D 0%, #D2691E 100%)'
                          } 
                        } 
                      }}
                    >
                      Üye Ol
                    </Button>
                  </Group>
                )}

                <motion.div whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}>
                  <ActionIcon 
                    variant="subtle" 
                    size="xl"
                    component={Link}
                    to="/favorilerim"
                    visibleFrom="sm"
                    styles={{ root: { color: 'white', '&:hover': { backgroundColor: 'rgba(255,255,255,0.15)' } } }}
                  >
                    <IconHeart size={24} />
                  </ActionIcon>
                </motion.div>

                <motion.div whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}>
                  <ActionIcon 
                    variant="subtle" 
                    size="xl"
                    onClick={openCart}
                    style={{ position: 'relative', color: 'white' }}
                    styles={{ root: { '&:hover': { backgroundColor: 'rgba(255,255,255,0.15)' } } }}
                  >
                    <IconShoppingCart size={24} />
                    <AnimatePresence>
                      {totalItems > 0 && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        >
                          <Badge 
                            size="xs" 
                            color="red" 
                            circle
                            style={{ 
                              position: 'absolute', 
                              top: -5, 
                              right: -5,
                              padding: 0,
                              width: 20,
                              height: 20,
                              fontFamily: 'Work Sans, sans-serif',
                              fontWeight: 700
                            }}
                          >
                            {totalItems}
                          </Badge>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </ActionIcon>
                </motion.div>
              </Group>
            </Group>
          </Container>

          {/* Desktop Navigation - Clean & Minimal */}
          <Box 
            visibleFrom="md"
            py={8}
            style={{
              background: 'linear-gradient(180deg, rgba(45, 22, 5, 0.85) 0%, rgba(45, 22, 5, 0.95) 100%)',
              backdropFilter: 'blur(10px)'
            }}
          >
            <Container size="xl">
              <Group gap={2} justify="center" wrap="nowrap">
                {/* Tüm Ürünler */}
                <UnstyledButton
                  component={Link}
                  to="/urunler"
                  py={8}
                  px={12}
                  className="nav-link"
                >
                  <Text 
                    size="xs" 
                    fw={600} 
                    c="white" 
                    style={{ 
                      fontFamily: 'Work Sans, sans-serif',
                      fontSize: '11px',
                      letterSpacing: '0.3px',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    TÜM ÜRÜNLER
                  </Text>
                </UnstyledButton>

                {/* Ana kategoriler with dropdown */}
                {mainCategories.map((cat) => {
                  const children = getChildCategories(cat._id);
                  const hasChildren = children.length > 0;

                  if (!hasChildren) {
                    return (
                      <UnstyledButton
                        key={cat._id}
                        component={Link}
                        to={`/kategori/${cat.slug}`}
                        py={8}
                        px={12}
                        className="nav-link"
                      >
                        <Text 
                          size="xs" 
                          fw={600} 
                          c="white" 
                          style={{ 
                            fontFamily: 'Work Sans, sans-serif',
                            fontSize: '11px',
                            letterSpacing: '0.3px',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {cat.name.toUpperCase()}
                        </Text>
                      </UnstyledButton>
                    );
                  }

                  return (
                    <HoverCard
                      key={cat._id}
                      position="bottom"
                      radius="md"
                      shadow="lg"
                      withinPortal
                      openDelay={50}
                      closeDelay={100}
                    >
                      <HoverCard.Target>
                        <UnstyledButton
                          component={Link}
                          to={`/kategori/${cat.slug}`}
                          py={8}
                          px={12}
                          className="nav-link"
                        >
                          <Group gap={3} wrap="nowrap">
                            <Text 
                              size="xs" 
                              fw={600} 
                              c="white" 
                              style={{ 
                                fontFamily: 'Work Sans, sans-serif',
                                fontSize: '11px',
                                letterSpacing: '0.3px',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {cat.name.toUpperCase()}
                            </Text>
                            <IconChevronDown size={10} color="rgba(255,255,255,0.5)" />
                          </Group>
                        </UnstyledButton>
                      </HoverCard.Target>

                      <HoverCard.Dropdown style={{ padding: 0, border: 'none', background: 'transparent' }}>
                        <CategoryDropdown category={cat} />
                      </HoverCard.Dropdown>
                    </HoverCard>
                  );
                })}
              </Group>
            </Container>
          </Box>

          <style>{`
            .nav-link {
              position: relative;
              border-radius: 4px;
              transition: all 0.2s ease;
            }
            .nav-link:hover {
              background: rgba(255, 255, 255, 0.1);
            }
            .nav-link::after {
              content: '';
              position: absolute;
              bottom: 6px;
              left: 50%;
              width: 0;
              height: 2px;
              background: #D2691E;
              transition: all 0.25s ease;
              transform: translateX(-50%);
              border-radius: 1px;
            }
            .nav-link:hover::after {
              width: 60%;
            }
            .dropdown-item:hover {
              background-color: #faf5f0 !important;
            }
          `}</style>
        </Box>
      </Box>

      {/* Mobile Menu Drawer */}
      <Drawer
        opened={opened}
        onClose={close}
        title={
          <Group gap={10}>
            <Image src="/logo.png" alt="Logo" h={35} w="auto" />
            <Text fw={700} style={{ fontFamily: 'Work Sans, sans-serif' }}>Wooden Costumes</Text>
          </Group>
        }
        size="xs"
        styles={{
          header: { backgroundColor: '#faf5f0' },
          body: { backgroundColor: '#faf5f0' }
        }}
      >
        <Stack gap="xs">
          <TextInput
            placeholder="Ürün ara..."
            leftSection={<IconSearch size={16} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSearch(e);
                close();
              }
            }}
          />
          
          <Divider my="sm" />
          
          <Text size="xs" c="dimmed" fw={600} tt="uppercase" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Kategoriler
          </Text>

          {/* Tüm Ürünler */}
          <UnstyledButton
            component={Link}
            to="/urunler"
            onClick={close}
            py="xs"
          >
            <Text size="sm" fw={500} style={{ fontFamily: 'Work Sans, sans-serif' }}>Tüm Ürünler</Text>
          </UnstyledButton>

          {/* Ana kategoriler ve alt kategoriler (Mobile) */}
          {mainCategories.map((cat) => {
            const children = getChildCategories(cat._id);
            const hasChildren = children.length > 0;
            const isExpanded = expandedMobileCategory === cat._id;

            return (
              <Box key={cat._id}>
                <Group justify="space-between" wrap="nowrap">
                  <UnstyledButton
                    component={Link}
                    to={`/kategori/${cat.slug}`}
                    onClick={close}
                    py="xs"
                    style={{ flex: 1 }}
                  >
                    <Text size="sm" fw={500} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                      {cat.name}
                    </Text>
                  </UnstyledButton>
                  {hasChildren && (
                    <ActionIcon
                      variant="subtle"
                      size="sm"
                      onClick={() => setExpandedMobileCategory(isExpanded ? null : cat._id)}
                    >
                      <IconChevronDown 
                        size={16} 
                        style={{ 
                          transform: isExpanded ? 'rotate(180deg)' : 'none',
                          transition: 'transform 0.2s'
                        }} 
                      />
                    </ActionIcon>
                  )}
                </Group>
                
                {hasChildren && (
                  <Collapse in={isExpanded}>
                    <Stack gap={4} pl="md" py="xs">
                      {children.map((child) => (
                        <UnstyledButton
                          key={child._id}
                          component={Link}
                          to={`/kategori/${child.slug}`}
                          onClick={close}
                          py={4}
                        >
                          <Group gap="xs">
                            <IconChevronRight size={12} color="#999" />
                            <Text size="sm" c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                              {child.name}
                            </Text>
                          </Group>
                        </UnstyledButton>
                      ))}
                    </Stack>
                  </Collapse>
                )}
              </Box>
            );
          })}

          <Divider my="sm" />

          {isAuthenticated ? (
            <>
              <Text size="xs" c="dimmed" fw={600} tt="uppercase" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                Hesabım
              </Text>
              <UnstyledButton component={Link} to="/hesabim" onClick={close} py="xs">
                <Group gap="xs">
                  <IconUser size={16} />
                  <Text size="sm">Profilim</Text>
                </Group>
              </UnstyledButton>
              <UnstyledButton component={Link} to="/siparislerim" onClick={close} py="xs">
                <Group gap="xs">
                  <IconPackage size={16} />
                  <Text size="sm">Siparişlerim</Text>
                </Group>
              </UnstyledButton>
              <UnstyledButton component={Link} to="/favorilerim" onClick={close} py="xs">
                <Group gap="xs">
                  <IconHeart size={16} />
                  <Text size="sm">Favorilerim</Text>
                </Group>
              </UnstyledButton>
              {user?.role === 'admin' && (
                <UnstyledButton component={Link} to="/admin" onClick={close} py="xs">
                  <Group gap="xs">
                    <IconSettings size={16} />
                    <Text size="sm" c="orange">Admin Panel</Text>
                  </Group>
                </UnstyledButton>
              )}
              <Button color="red" variant="light" onClick={() => { handleLogout(); close(); }} mt="sm">
                Çıkış Yap
              </Button>
            </>
          ) : (
            <Group grow>
              <Button component={Link} to="/giris" onClick={close} variant="outline" color="orange">
                Giriş
              </Button>
              <Button component={Link} to="/kayit" onClick={close} color="orange">
                Kayıt Ol
              </Button>
            </Group>
          )}
        </Stack>
      </Drawer>

      {/* Cart Drawer */}
      <Drawer
        opened={cartOpened}
        onClose={closeCart}
        title={
          <Group gap="xs">
            <IconShoppingCart size={22} />
            <Text fw={700} style={{ fontFamily: 'Work Sans, sans-serif' }}>Sepetim ({totalItems})</Text>
          </Group>
        }
        position="right"
        size="md"
        styles={{
          header: { backgroundColor: '#faf5f0' },
          body: { backgroundColor: '#faf5f0' }
        }}
      >
        {items.length === 0 ? (
          <Stack align="center" justify="center" h={300}>
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <IconShoppingCart size={64} color="#d4a574" />
            </motion.div>
            <Text c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>Sepetiniz boş</Text>
            <Button component={Link} to="/urunler" onClick={closeCart} color="orange">
              Alışverişe Başla
            </Button>
          </Stack>
        ) : (
          <Stack justify="space-between" h="calc(100vh - 120px)">
            <Stack gap="md" style={{ overflowY: 'auto', flex: 1 }}>
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div
                    key={item._id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <Group wrap="nowrap" align="flex-start">
                      <Box
                        w={80}
                        h={80}
                        style={{
                          borderRadius: 12,
                          overflow: 'hidden',
                          flexShrink: 0
                        }}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </Box>
                      <Stack gap={4} style={{ flex: 1 }}>
                        <Text size="sm" fw={600} lineClamp={2} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                          {item.name}
                        </Text>
                        <Text size="sm" c="orange.7" fw={700} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                          ₺{(item.salePrice || item.price).toLocaleString('tr-TR')}
                        </Text>
                        <Group gap="xs">
                          <ActionIcon 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateQuantity(item._id, item.quantity - 1)}
                          >
                            -
                          </ActionIcon>
                          <Text size="sm" fw={600}>{item.quantity}</Text>
                          <ActionIcon 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateQuantity(item._id, item.quantity + 1)}
                          >
                            +
                          </ActionIcon>
                          <ActionIcon 
                            size="sm" 
                            color="red" 
                            variant="subtle"
                            onClick={() => removeFromCart(item._id)}
                            ml="auto"
                          >
                            ×
                          </ActionIcon>
                        </Group>
                      </Stack>
                    </Group>
                  </motion.div>
                ))}
              </AnimatePresence>
            </Stack>

            <Box>
              <Divider my="md" />
              <Group justify="space-between" mb="md">
                <Text fw={600} style={{ fontFamily: 'Work Sans, sans-serif' }}>Toplam</Text>
                <Text fw={700} size="xl" c="orange.7" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                  ₺{totalPrice.toLocaleString('tr-TR')}
                </Text>
              </Group>
              <Stack gap="xs">
                <Button 
                  component={Link} 
                  to="/sepet" 
                  variant="outline" 
                  color="orange"
                  onClick={closeCart}
                  fullWidth
                  size="md"
                >
                  Sepeti Görüntüle
                </Button>
                <Button 
                  component={Link} 
                  to="/odeme" 
                  color="orange"
                  onClick={closeCart}
                  fullWidth
                  size="md"
                >
                  Ödemeye Geç
                </Button>
              </Stack>
            </Box>
          </Stack>
        )}
      </Drawer>
    </>
  );
}
