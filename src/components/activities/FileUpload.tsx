'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, FileImage, FileText, Loader2, CheckCircle2 } from 'lucide-react'
import { cn, formatFileSize } from '@/lib/utils'
import { ACCEPTED_FILE_TYPES, MAX_FILE_SIZE } from '@/constants'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

interface FileUploadProps {
  onUploadComplete: (result: { url: string; path: string; fileName: string }) => void
  onUploadError?: (error: string) => void
  bucket?: string
  accept?: string[]
  maxSize?: number
  disabled?: boolean
  existingUrl?: string
  label?: string
}

export function FileUpload({
  onUploadComplete,
  onUploadError,
  bucket,
  accept = ACCEPTED_FILE_TYPES,
  maxSize = MAX_FILE_SIZE,
  disabled = false,
  existingUrl,
  label = 'Upload proof',
}: FileUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<{
    name: string
    size: number
    url: string
    type: string
  } | null>(null)
  const [preview, setPreview] = useState<string | null>(existingUrl ?? null)

  const uploadFile = async (file: File) => {
    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      if (bucket) formData.append('bucket', bucket)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Upload failed')

      setUploadedFile({
        name: file.name,
        size: file.size,
        url: json.url,
        type: file.type,
      })

      if (file.type.startsWith('image/')) {
        setPreview(json.url)
      }

      onUploadComplete({ url: json.url, path: json.path, fileName: json.fileName })
      toast.success('File uploaded successfully')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed'
      toast.error(msg)
      onUploadError?.(msg)
    } finally {
      setIsUploading(false)
    }
  }

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        uploadFile(acceptedFiles[0])
      }
    },
    []
  )

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
      'application/pdf': ['.pdf'],
    },
    maxSize,
    maxFiles: 1,
    disabled: disabled || isUploading,
  })

  const clearFile = () => {
    setUploadedFile(null)
    setPreview(null)
  }

  const isImage = uploadedFile?.type.startsWith('image/') || preview?.match(/\.(jpg|jpeg|png|webp)$/i)

  return (
    <div className="space-y-3">
      {label && (
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</p>
      )}

      {uploadedFile || existingUrl ? (
        <div className="relative rounded-xl border-2 border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 p-4">
          <div className="flex items-start gap-3">
            {preview && isImage ? (
              <div className="relative h-16 w-16 flex-shrink-0 rounded-lg overflow-hidden border border-green-200 dark:border-green-700">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Preview" className="h-full w-full object-cover" />
              </div>
            ) : (
              <div className="h-16 w-16 flex-shrink-0 rounded-lg bg-green-100 dark:bg-green-800 flex items-center justify-center">
                <FileText className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400 flex-shrink-0" />
                <span className="text-sm font-medium text-green-800 dark:text-green-300 truncate">
                  {uploadedFile?.name ?? 'Existing file'}
                </span>
              </div>
              {uploadedFile?.size && (
                <p className="text-xs text-green-600 dark:text-green-400 mt-0.5">
                  {formatFileSize(uploadedFile.size)}
                </p>
              )}
              <p className="text-xs text-green-600 dark:text-green-400 mt-0.5">
                Upload successful
              </p>
            </div>
            {!disabled && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={clearFile}
                className="h-7 w-7 text-green-600 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex-shrink-0"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={cn(
            'relative rounded-xl border-2 border-dashed transition-all duration-200 cursor-pointer',
            isDragActive
              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 scale-[1.01]'
              : 'border-gray-200 dark:border-gray-700 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-gray-50 dark:hover:bg-gray-800/50',
            (disabled || isUploading) && 'opacity-50 cursor-not-allowed',
            fileRejections.length > 0 && 'border-red-400 bg-red-50 dark:bg-red-900/10'
          )}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center justify-center py-8 px-4 gap-3">
            {isUploading ? (
              <>
                <div className="h-12 w-12 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                  <Loader2 className="h-6 w-6 text-indigo-600 animate-spin" />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  Uploading...
                </p>
              </>
            ) : isDragActive ? (
              <>
                <div className="h-12 w-12 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                  <Upload className="h-6 w-6 text-indigo-600" />
                </div>
                <p className="text-sm text-indigo-600 font-medium">Drop your file here</p>
              </>
            ) : (
              <>
                <div className="h-12 w-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                  <div className="flex gap-1">
                    <FileImage className="h-5 w-5 text-gray-400" />
                    <FileText className="h-5 w-5 text-gray-400" />
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <span className="font-medium text-indigo-600 dark:text-indigo-400">
                      Click to upload
                    </span>{' '}
                    or drag and drop
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    PNG, JPG, WEBP, PDF up to {formatFileSize(maxSize)}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {fileRejections.length > 0 && (
        <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3">
          {fileRejections.map(({ file, errors }) => (
            <div key={file.name}>
              {errors.map((e) => (
                <p key={e.code} className="text-xs text-red-600 dark:text-red-400">
                  {e.code === 'file-too-large'
                    ? `File is too large. Max size is ${formatFileSize(maxSize)}`
                    : e.code === 'file-invalid-type'
                    ? 'File type not supported. Please use PNG, JPG, WEBP, or PDF'
                    : e.message}
                </p>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}