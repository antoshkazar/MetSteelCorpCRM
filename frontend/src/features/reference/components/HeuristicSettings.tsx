import { Paper, Stack, Typography, Slider, Button } from '@mui/material';
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'heuristic-settings';

type HeuristicSettingsState = {
  placementTightness: number;
  loadingTightness: number;
};

const defaults: HeuristicSettingsState = {
  placementTightness: 0.5,
  loadingTightness: 0.5,
};

export const HeuristicSettings = () => {
  const [settings, setSettings] = useState<HeuristicSettingsState>(defaults);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as HeuristicSettingsState;
        setSettings({ ...defaults, ...parsed });
      } catch {
        setSettings(defaults);
      }
    }
  }, []);

  const handleChange = (key: keyof HeuristicSettingsState, value: number) => {
    const next = { ...settings, [key]: value };
    setSettings(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const reset = () => {
    setSettings(defaults);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2}>
        <Typography variant="h6">Heuristic tuning</Typography>
        <Typography variant="body2" color="text.secondary">
          Adjust placement/loading aggressiveness (0 = loose, 1 = tight). Stored locally.
        </Typography>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
          <Typography variant="body2" sx={{ minWidth: 160 }}>
            Placement tightness
          </Typography>
          <Slider
            value={settings.placementTightness}
            min={0}
            max={1}
            step={0.05}
            onChange={(_, v) => handleChange('placementTightness', v as number)}
            sx={{ flex: 1 }}
          />
          <Typography variant="body2">{Math.round(settings.placementTightness * 100)}%</Typography>
        </Stack>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
          <Typography variant="body2" sx={{ minWidth: 160 }}>
            Loading tightness
          </Typography>
          <Slider
            value={settings.loadingTightness}
            min={0}
            max={1}
            step={0.05}
            onChange={(_, v) => handleChange('loadingTightness', v as number)}
            sx={{ flex: 1 }}
          />
          <Typography variant="body2">{Math.round(settings.loadingTightness * 100)}%</Typography>
        </Stack>
        <Button variant="outlined" onClick={reset} size="small">
          Reset to defaults
        </Button>
      </Stack>
    </Paper>
  );
};
