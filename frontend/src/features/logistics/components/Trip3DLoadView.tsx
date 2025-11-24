import { useMemo, useRef, useState } from 'react';
import { Box, Chip, Paper, Slider, Stack, Typography } from '@mui/material';
import type { Trip } from '../types';
import { useLocale } from '../../../i18n';

interface Props {
  trip?: Trip | null;
}

export const Trip3DLoadView = ({ trip }: Props) => {
  const { t } = useLocale();
  const [rotX, setRotX] = useState(165);
  const [rotY, setRotY] = useState(-25);
  const [zoom, setZoom] = useState(1);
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

  type Placement = {
    id: string;
    length: number;
    width: number;
    height: number;
    x: number;
    y: number;
    z: number;
  };

  // Simple shelf-based heuristic: fill along length, wrap rows across width, then layers upward.
  const placements = useMemo<Placement[]>(() => {
    const placed: Placement[] = [];
    if (!billets.length) return placed;

    let cursorX = 0;
    let cursorZ = 0;
    let layerY = 0;
    let rowWidth = 0; // max width in current row
    let layerHeight = 0; // max height in current layer

    const pushBillet = (b: Placement) => {
      placed.push(b);
      cursorX += b.length;
      rowWidth = Math.max(rowWidth, b.width);
      layerHeight = Math.max(layerHeight, b.height);
    };

    const startNewRow = () => {
      cursorX = 0;
      cursorZ += rowWidth;
      rowWidth = 0;
    };

    const startNewLayer = () => {
      cursorX = 0;
      cursorZ = 0;
      layerY += layerHeight;
      rowWidth = 0;
      layerHeight = 0;
    };

    billets.forEach((b) => {
      // skip if billet bigger than truck dimensions
      if (
        b.length > truckLength ||
        b.width > truckWidth ||
        b.height > truckHeight
      ) {
        return;
      }
      // move to new row if needed
      if (cursorX + b.length > truckLength) {
        startNewRow();
      }
      // move to new layer if needed
      if (cursorZ + b.width > truckWidth) {
        startNewLayer();
      }
      // if still doesn't fit vertically, skip
      if (layerY + b.height > truckHeight) {
        return;
      }
      // final guard for width after row move
      if (cursorZ + b.width > truckWidth) {
        return;
      }
      const placement: Placement = {
        ...b,
        x: cursorX,
        y: layerY,
        z: cursorZ,
      };
      pushBillet(placement);
    });

    return placed;
  }, [billets, truckHeight, truckLength, truckWidth]);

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
        <Slider
          size="small"
          value={zoom}
          onChange={(_, v) => setZoom(v as number)}
          min={0.6}
          max={1.6}
          step={0.05}
          sx={{ width: 160 }}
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
            transform: `scale(${zoom}) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(120px)`,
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
                transform: `rotateX(-90deg) translateZ(-${(truckHeight * scale) / 2}px)`,
                style: {
                  border: '2px solid rgba(0,0,0,0.25)',
                  background:
                    'linear-gradient(135deg, rgba(0,0,0,0.08), rgba(0,0,0,0.16))',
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

          {placements.length > 0 && (
            <Box
              sx={{
                position: 'absolute',
                transformStyle: 'preserve-3d',
                width: 0,
                height: 0,
              }}
            >
              {placements.map((p, idx) => {
                // place inside truck using its own coordinates (rear-left-bottom as origin)
                const offsetX = (p.x + p.length / 2 - truckLength / 2) * scale;
                const offsetY =
                  (p.y + p.height / 2 - truckHeight / 2) * scale;
                const offsetZ = (p.z + p.width / 2 - truckWidth / 2) * scale;
                const color = `hsl(${(idx * 67) % 360},65%,55%)`;
                return (
                  <Box
                    key={p.id}
                    sx={{
                      position: 'absolute',
                      transformStyle: 'preserve-3d',
                      width: 0,
                      height: 0,
                      transform: `translate3d(${offsetX}px, ${offsetY}px, ${offsetZ}px)`,
                    }}
                  >
                    {[
                      {
                        name: 'front',
                        w: p.length * scale,
                        h: p.height * scale,
                        transform: `translateZ(${(p.width * scale) / 2}px)`,
                        style: {
                          border: `2px solid ${color}`,
                          background: `${color}14`,
                        },
                      },
                      {
                        name: 'back',
                        w: p.length * scale,
                        h: p.height * scale,
                        transform: `rotateY(180deg) translateZ(${(p.width * scale) / 2}px)`,
                        style: { border: `2px solid ${color}` },
                      },
                      {
                        name: 'right',
                        w: p.width * scale,
                        h: p.height * scale,
                        transform: `rotateY(90deg) translateZ(${(p.length * scale) / 2}px)`,
                        style: { border: `2px solid ${color}` },
                      },
                      {
                        name: 'left',
                        w: p.width * scale,
                        h: p.height * scale,
                        transform: `rotateY(-90deg) translateZ(${(p.length * scale) / 2}px)`,
                        style: { border: `2px solid ${color}` },
                      },
                      {
                        name: 'top',
                        w: p.length * scale,
                        h: p.width * scale,
                        transform: `rotateX(90deg) translateZ(${(p.height * scale) / 2}px)`,
                        style: { border: `2px solid ${color}` },
                      },
                      {
                        name: 'bottom',
                        w: p.length * scale,
                        h: p.width * scale,
                        transform: `rotateX(-90deg) translateZ(${(p.height * scale) / 2}px)`,
                        style: {
                          border: `2px solid ${color}`,
                          background: `${color}24`,
                        },
                      },
                    ].map((face) => (
                      <Box
                        key={`${p.id}-${face.name}`}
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
