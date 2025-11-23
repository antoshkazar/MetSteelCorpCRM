import { useRef, useState } from 'react';
import { Box, Chip, Paper, Slider, Stack, Typography } from '@mui/material';
import type { Trip } from '../types';
import { useLocale } from '../../../i18n';

interface Props {
  trip?: Trip | null;
}

export const Trip3DLoadView = ({ trip }: Props) => {
  const { t } = useLocale();
  const [rotX, setRotX] = useState(-15);
  const [rotY, setRotY] = useState(-25);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    rotX: number;
    rotY: number;
  } | null>(null);

  const truckLength = trip?.machine?.bodyLengthMm ?? 12000;
  const truckWidth = trip?.machine?.bodyWidthMm ?? 2500;
  const truckHeight = trip?.machine?.bodyHeightMm ?? 3000;
  const maxDisplayWidth = 480;
  const scale = Math.min(
    maxDisplayWidth / truckLength,
    (maxDisplayWidth * 0.5) / truckWidth,
    0.04,
  );

  const billets =
    trip?.tripBillets
      ?.filter((tb) => tb.billet)
      .map((tb) => ({
        id: tb.billet!.id,
        length: tb.billet?.lengthMm ?? 1000,
        width: tb.billet?.widthMm ?? 1000,
        height: tb.billet?.heightMm ?? 500,
      }))
      .sort(
        (a, b) =>
          b.length * b.width * b.height - a.length * a.width * a.height,
      ) ?? [];

  const handlePointerDown = (e: React.PointerEvent) => {
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      rotX,
      rotY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setRotY(dragRef.current.rotY + dx * 0.25);
    setRotX(dragRef.current.rotX - dy * 0.25);
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" mb={2}>
        <Stack spacing={0.5}>
          <Typography variant="h6">{t('logistics.3d.title')}</Typography>
          {trip ? (
            <Typography variant="body2" color="text.secondary">
              {trip.machine?.registrationNumber} · {trip.machine?.machineType}
            </Typography>
          ) : (
            <Typography color="text.secondary">{t('logistics.3d.noTrip')}</Typography>
          )}
        </Stack>
        {trip && (
          <Chip
            size="small"
            label={t(`logistics.trips.status.${trip.status}`)}
            color={
              trip.status === 'COMPLETED'
                ? 'success'
                : trip.status === 'IN_PROGRESS'
                  ? 'info'
                  : trip.status === 'CANCELLED'
                    ? 'error'
                    : 'default'
            }
          />
        )}
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center" mb={2}>
        <Typography variant="caption" color="text.secondary">
          {t('logistics.3d.legend', {
            length: `${truckLength}mm`,
            width: `${truckWidth}mm`,
            height: `${truckHeight}mm`,
          })}
        </Typography>
        <Slider
          size="small"
          value={rotY}
          onChange={(_, v) => setRotY(v as number)}
          min={-180}
          max={180}
          sx={{ width: 180 }}
        />
      </Stack>

      <Box
        sx={{
          width: '100%',
          height: 420,
          perspective: 1100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          userSelect: 'none',
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <Box
          sx={{
            position: 'relative',
            width: truckLength * scale,
            height: truckHeight * scale,
            transformStyle: 'preserve-3d',
            transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(120px)`,
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              transformStyle: 'preserve-3d',
              width: 0,
              height: 0,
            }}
          >
            {[
              {
                name: 'front',
                w: truckLength * scale,
                h: truckHeight * scale,
                transform: `translateZ(${(truckWidth * scale) / 2}px)`,
                style: {
                  border: '2px solid rgba(92,157,237,0.35)',
                  background: 'rgba(92,157,237,0.04)',
                },
              },
              {
                name: 'back',
                w: truckLength * scale,
                h: truckHeight * scale,
                transform: `rotateY(180deg) translateZ(${(truckWidth * scale) / 2}px)`,
                style: { border: '2px solid rgba(92,157,237,0.35)' },
              },
              {
                name: 'right',
                w: truckWidth * scale,
                h: truckHeight * scale,
                transform: `rotateY(90deg) translateZ(${(truckLength * scale) / 2}px)`,
                style: {
                  border: '2px solid rgba(92,157,237,0.35)',
                  background: 'rgba(92,157,237,0.05)',
                },
              },
              {
                name: 'left',
                w: truckWidth * scale,
                h: truckHeight * scale,
                transform: `rotateY(-90deg) translateZ(${(truckLength * scale) / 2}px)`,
                style: { border: '2px solid rgba(92,157,237,0.35)' },
              },
              {
                name: 'top',
                w: truckLength * scale,
                h: truckWidth * scale,
                transform: `rotateX(90deg) translateZ(${(truckHeight * scale) / 2}px)`,
                style: { border: '2px solid rgba(92,157,237,0.25)' },
              },
              {
                name: 'bottom',
                w: truckLength * scale,
                h: truckWidth * scale,
                transform: `rotateX(-90deg) translateZ(${(truckHeight * scale) / 2}px)`,
                style: {
                  border: '2px solid rgba(92,157,237,0.6)',
                  background:
                    'linear-gradient(135deg, rgba(92,157,237,0.12), rgba(92,157,237,0.18))',
                },
              },
            ].map((face) => (
              <Box
                key={face.name}
                sx={{
                  position: 'absolute',
                  top: -face.h / 2,
                  left: -face.w / 2,
                  width: face.w,
                  height: face.h,
                  transformStyle: 'preserve-3d',
                  transform: face.transform,
                  ...face.style,
                }}
              />
            ))}
          </Box>

          {billets.length > 0 && (
            <Box
              sx={{
                position: 'absolute',
                transformStyle: 'preserve-3d',
                width: 0,
                height: 0,
              }}
            >
              {billets.map((b, idx) => {
                const gap = 30 * scale;
                const offsetX =
                  (truckLength * scale) / 2 +
                  b.length * scale +
                  80 +
                  idx * (b.length * scale + gap);
                const offsetY = -idx * 10; // small stagger for visibility
                const color = `hsl(${(idx * 67) % 360},65%,55%)`;
                return (
                  <Box
                    key={b.id}
                    sx={{
                      position: 'absolute',
                      transformStyle: 'preserve-3d',
                      width: 0,
                      height: 0,
                      transform: `translate3d(${offsetX}px, ${offsetY}px, -${(truckWidth * scale) / 2}px)`,
                    }}
                  >
                    {[
                      {
                        name: 'front',
                        w: b.length * scale,
                        h: b.height * scale,
                        transform: `translateZ(${(b.width * scale) / 2}px)`,
                        style: {
                          border: `2px solid ${color}`,
                          background: `${color}14`,
                        },
                      },
                      {
                        name: 'back',
                        w: b.length * scale,
                        h: b.height * scale,
                        transform: `rotateY(180deg) translateZ(${(b.width * scale) / 2}px)`,
                        style: { border: `2px solid ${color}` },
                      },
                      {
                        name: 'right',
                        w: b.width * scale,
                        h: b.height * scale,
                        transform: `rotateY(90deg) translateZ(${(b.length * scale) / 2}px)`,
                        style: { border: `2px solid ${color}` },
                      },
                      {
                        name: 'left',
                        w: b.width * scale,
                        h: b.height * scale,
                        transform: `rotateY(-90deg) translateZ(${(b.length * scale) / 2}px)`,
                        style: { border: `2px solid ${color}` },
                      },
                      {
                        name: 'top',
                        w: b.length * scale,
                        h: b.width * scale,
                        transform: `rotateX(90deg) translateZ(${(b.height * scale) / 2}px)`,
                        style: { border: `2px solid ${color}` },
                      },
                      {
                        name: 'bottom',
                        w: b.length * scale,
                        h: b.width * scale,
                        transform: `rotateX(-90deg) translateZ(${(b.height * scale) / 2}px)`,
                        style: {
                          border: `2px solid ${color}`,
                          background: `${color}24`,
                        },
                      },
                    ].map((face) => (
                      <Box
                        key={`${b.id}-${face.name}`}
                        sx={{
                          position: 'absolute',
                          top: -face.h / 2,
                          left: -face.w / 2,
                          width: face.w,
                          height: face.h,
                          transformStyle: 'preserve-3d',
                          transform: face.transform,
                          ...face.style,
                        }}
                      />
                    ))}
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>
      </Box>
    </Paper>
  );
};
