import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { useRef, useState } from 'react';

type FieldConfig<T> = {
  key: keyof T;
  label: string;
  type?: 'text' | 'number';
};

interface Props<T extends { id: string }> {
  title: string;
  rows?: T[];
  fields: FieldConfig<T>[];
  onCreate: (payload: Partial<T>) => Promise<unknown> | void;
  onUpdate: (id: string, payload: Partial<T>) => Promise<unknown> | void;
  onDelete: (id: string) => Promise<unknown> | void;
}

export function ReferenceTable<T extends { id: string }>({
  title,
  rows,
  fields,
  onCreate,
  onUpdate,
  onDelete,
}: Props<T>) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<Partial<T>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isEditing = Boolean(editingId);

  const handleEdit = (row: T) => {
    setEditingId(row.id);
    setFormValues(row);
  };

  const handleReset = () => {
    setEditingId(null);
    setFormValues({});
  };

  const handleSubmit = async () => {
    if (isEditing && editingId) {
      await onUpdate(editingId, formValues);
    } else {
      await onCreate(formValues);
    }
    handleReset();
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(rows ?? [], null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/\s+/g, '-').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const json = JSON.parse(String(e.target?.result ?? '[]'));
        if (Array.isArray(json)) {
          for (const row of json) {
            await onCreate(row as Partial<T>);
          }
        }
      } catch (err) {
        console.error('Import failed', err);
      }
    };
    reader.readAsText(file);
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        gap={1}
        mb={2}
      >
        <Typography variant="h6">{title}</Typography>
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            startIcon={<FileDownloadIcon />}
            onClick={exportJson}
            variant="outlined"
          >
            Export JSON
          </Button>
          <Button
            size="small"
            startIcon={<UploadFileIcon />}
            variant="outlined"
            onClick={() => fileInputRef.current?.click()}
          >
            Import
          </Button>
          <input
            type="file"
            hidden
            accept="application/json"
            ref={fileInputRef}
            onChange={handleImport}
          />
        </Stack>
      </Stack>

      <Box component="form" onSubmit={(e) => e.preventDefault()} sx={{ mb: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          {fields.map((field) => (
            <TextField
              key={String(field.key)}
              label={field.label}
              size="small"
              type={field.type ?? 'text'}
              value={(formValues[field.key] as any) ?? ''}
              onChange={(e) =>
                setFormValues((prev) => ({
                  ...prev,
                  [field.key]:
                    field.type === 'number' ? Number(e.target.value) : e.target.value,
                }))
              }
              sx={{ minWidth: 160 }}
            />
          ))}
          <Button variant="contained" onClick={handleSubmit}>
            {isEditing ? 'Save' : 'Add'}
          </Button>
          {isEditing && (
            <Button variant="text" onClick={handleReset}>
              Cancel
            </Button>
          )}
        </Stack>
      </Box>

      <Table size="small">
        <TableHead>
          <TableRow>
            {fields.map((field) => (
              <TableCell key={String(field.key)}>{field.label}</TableCell>
            ))}
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows?.map((row) => (
            <TableRow key={row.id} hover>
              {fields.map((field) => (
                <TableCell key={String(field.key)}>
                  {typeof row[field.key] === 'number' ? (
                    <Chip size="small" label={row[field.key] as any} />
                  ) : (
                    (row[field.key] as any) ?? '—'
                  )}
                </TableCell>
              ))}
              <TableCell>
                <IconButton size="small" onClick={() => handleEdit(row)}>
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton size="small" onClick={() => onDelete(row.id)}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}
