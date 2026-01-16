import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import UploadIcon from '../assets/upload.svg';
import Clear from '../assets/cancel.svg';
import { useAppMutation } from '../utils/Api';

interface Props {
  value?: string;
  onChange: (path: string | null) => void;
  label?: string;
  accept?: string;
  maxSize?: number;
  style?: any;
  disabled?: boolean;
  viewMode?: boolean;
  path: string;
}

export default function FileUpload({
  value,
  onChange,
  label = 'Upload File',
  accept = 'image/*',
  maxSize = 5,
  style,
  disabled = false,
  viewMode = false,
  path,
}: Props) {
  const [error, setError] = useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const uploadMutation = useAppMutation({
    path,
    method: 'post',
    mutationOptions: {
      enabled: path,
      onSuccess: (data: any) => {
        onChange(data.path || data.url);
        setError(null);
        if (inputRef.current) {
          inputRef.current.value = '';
        }
      },
      onError: (err: any) => {
        setError('Failed to upload file');
        console.error(err);
        if (inputRef.current) {
          inputRef.current.value = '';
        }
      },
    },
  });

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxSize) {
      setError(`File size must be less than ${maxSize}MB`);
      return;
    }

    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    uploadMutation.mutate(formData);
  };

  const handleRemove = () => {
    onChange(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleClick = () => {
    if (!disabled && !uploadMutation.isPending && !viewMode) {
      inputRef.current?.click();
    }
  };

  return (
    <View style={[styles.container, style]}>
      {!viewMode && (
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileSelect}
          style={{ display: 'none' }}
          disabled={disabled || uploadMutation.isPending}
        />
      )}

      {!value ? (
        !viewMode && (
          <Pressable
            onPress={handleClick}
            disabled={disabled || uploadMutation.isPending}
            style={[styles.uploadButton, disabled && styles.disabled]}
          >
            {uploadMutation.isPending ? (
              <ActivityIndicator size="small" color="#007bff" />
            ) : (
              <>
                <Image source={{ uri: UploadIcon }} style={styles.icon} />
                <Text style={styles.label}>{label}</Text>
              </>
            )}
          </Pressable>
        )
      ) : (
        <View style={styles.preview}>
          {value?.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
            <Image source={{ uri: value }} style={styles.previewImage} />
          ) : (
            <View style={styles.fileInfo}>
              <Text style={styles.fileName} numberOfLines={1}>
                {value.split('/').pop()}
              </Text>
            </View>
          )}
          {!disabled && !viewMode && (
            <Pressable onPress={handleRemove} style={styles.removeButton}>
              <Image source={{ uri: Clear }} style={styles.clearIcon} />
            </Pressable>
          )}
        </View>
      )}

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    width: '100%',
  },
  uploadButton: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    minHeight: 120,
  },
  disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  icon: {
    width: 32,
    height: 32,
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    color: '#6b7280',
  },
  preview: {
    position: 'relative',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: 200,
    resizeMode: 'contain',
  },
  fileInfo: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
    backgroundColor: '#f9fafb',
  },
  fileName: {
    fontSize: 14,
    color: '#374151',
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 8,
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  clearIcon: {
    width: 16,
    height: 16,
  },
  error: {
    color: '#ef4444',
    fontSize: 12,
    marginTop: 4,
  },
});
