import { useMemo } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Divider,
  Drawer,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Select,
  Toolbar,
  Typography,
  Button,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { createNavigationSections } from '../../navigation';
import { useState } from 'react';
import { useLocale } from '../../i18n';
import { useAuth } from '../../features/auth/AuthProvider';

const drawerWidth = 260;

export const AppLayout = () => {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { t, locale, setLocale } = useLocale();
  const { user, logout } = useAuth();
  const currentUserName = useMemo(() => {
    if (user?.fullName) return user.fullName;
    if (user?.email) return user.email;
    return 'User';
  }, [user]);

  const navigationSections = useMemo(
    () => createNavigationSections(t),
    [t],
  );

  const handleChangeLanguage = (event: SelectChangeEvent<string>) => {
    setLocale(event.target.value as 'en' | 'ru');
  };

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Toolbar>
        <Typography variant="h6" noWrap component="div">
          Steel Plant
        </Typography>
      </Toolbar>
      <Divider />
      <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
        {navigationSections.map((section) => (
          <Box key={section.title} sx={{ px: 1, py: 1 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ px: 2, textTransform: 'uppercase', letterSpacing: 0.5 }}
            >
              {section.title}
            </Typography>
            <List dense disablePadding>
              {section.items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <ListItem key={item.path} disablePadding>
                    <ListItemButton
                      component={NavLink}
                      to={item.path}
                      selected={isActive}
                      onClick={() => setMobileOpen(false)}
                    >
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText primary={item.label} />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>
      <Divider />
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Build #{import.meta.env.VITE_APP_VERSION ?? 'dev'}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: 'primary.main',
        }}
      >
        <Toolbar
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton
              color="inherit"
              edge="start"
              sx={{ display: { md: 'none' } }}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" noWrap>
              {t('layout.appName')}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              marginLeft: 'auto',
            }}
          >
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel sx={{ color: 'white' }} id="locale-select-label">
                {t('layout.language')}
              </InputLabel>
              <Select
                labelId="locale-select-label"
                id="locale-select"
                value={locale}
                label={t('layout.language')}
                onChange={handleChangeLanguage}
                sx={{
                  color: 'white',
                  '.MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(255,255,255,0.6)',
                  },
                  '.MuiSvgIcon-root': {
                    color: 'white',
                  },
                }}
              >
                <MenuItem value="en">ENG</MenuItem>
                <MenuItem value="ru">РУС</MenuItem>
              </Select>
            </FormControl>
            <Typography variant="body2">{t('layout.loggedIn')}</Typography>
            <Typography variant="subtitle2" fontWeight={600}>
              {currentUserName}
            </Typography>
            <Avatar sx={{ width: 32, height: 32 }}>
              {currentUserName.charAt(0).toUpperCase()}
            </Avatar>
            <Button
              variant="outlined"
              color="inherit"
              size="small"
              onClick={logout}
              sx={{ borderColor: 'rgba(255,255,255,0.7)' }}
            >
              {t('auth.signOut')}
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              width: drawerWidth,
            },
          }}
        >
          {drawerContent}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
            },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          minHeight: '100vh',
          backgroundColor: 'background.default',
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
};

