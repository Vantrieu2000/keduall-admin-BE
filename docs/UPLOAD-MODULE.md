# Upload Module Documentation

## Overview

The Upload Module provides file upload functionality for the Keduall Admin Backend. It supports single and multiple image uploads with validation for file type and size.

## Features

- ✅ Single image upload
- ✅ Multiple images upload (up to 10 files)
- ✅ File type validation (JPEG, PNG, GIF)
- ✅ File size validation (max 5MB)
- ✅ JWT authentication required
- ✅ Static file serving
- ✅ Automatic file naming (timestamp + original name)

## Configuration

### Storage Configuration

Files are stored in the `uploads` directory within the application source:

```
keduall-admin/
├── src/
├── uploads/          # Uploaded files stored here
│   └── .gitkeep
└── ...
```

### File Naming Strategy

Files are automatically renamed using the following pattern:
```
{timestamp}-{originalName}.{extension}
```

Example: `1234567890-profile-picture.jpg`

### Validation Rules

**Allowed MIME Types:**
- `image/jpeg`
- `image/png`
- `image/gif`

**Maximum File Size:** 5MB (5,242,880 bytes)

## API Endpoints

### 1. Upload Single Image

**Endpoint:** `POST /upload/image`

**Authentication:** Required (JWT Bearer Token)

**Request:**
- Content-Type: `multipart/form-data`
- Field name: `file`
- File type: Image (JPEG, PNG, or GIF)
- Max size: 5MB

**Response (201 Created):**
```json
{
  "filename": "1234567890-image.jpg",
  "originalName": "image.jpg",
  "path": "/uploads/1234567890-image.jpg",
  "size": 1024000,
  "mimetype": "image/jpeg",
  "url": "/uploads/1234567890-image.jpg"
}
```

**Error Responses:**
- `400 Bad Request` - Invalid file format or size
- `401 Unauthorized` - Missing or invalid JWT token

**Example (cURL):**
```bash
curl -X POST http://localhost:3000/upload/image \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@/path/to/image.jpg"
```

**Example (JavaScript/Fetch):**
```javascript
const formData = new FormData();
formData.append('file', fileInput.files[0]);

const response = await fetch('http://localhost:3000/upload/image', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});

const result = await response.json();
console.log(result.url); // Use this URL to reference the uploaded file
```

### 2. Upload Multiple Images

**Endpoint:** `POST /upload/images`

**Authentication:** Required (JWT Bearer Token)

**Request:**
- Content-Type: `multipart/form-data`
- Field name: `files` (multiple)
- File type: Images (JPEG, PNG, or GIF)
- Max size per file: 5MB
- Max files: 10

**Response (201 Created):**
```json
[
  {
    "filename": "1234567890-image1.jpg",
    "originalName": "image1.jpg",
    "path": "/uploads/1234567890-image1.jpg",
    "size": 1024000,
    "mimetype": "image/jpeg",
    "url": "/uploads/1234567890-image1.jpg"
  },
  {
    "filename": "1234567891-image2.png",
    "originalName": "image2.png",
    "path": "/uploads/1234567891-image2.png",
    "size": 2048000,
    "mimetype": "image/png",
    "url": "/uploads/1234567891-image2.png"
  }
]
```

**Error Responses:**
- `400 Bad Request` - Invalid file format, size, or no files provided
- `401 Unauthorized` - Missing or invalid JWT token

**Example (cURL):**
```bash
curl -X POST http://localhost:3000/upload/images \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "files=@/path/to/image1.jpg" \
  -F "files=@/path/to/image2.png"
```

**Example (JavaScript/Fetch):**
```javascript
const formData = new FormData();
for (const file of fileInput.files) {
  formData.append('files', file);
}

const response = await fetch('http://localhost:3000/upload/images', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});

const results = await response.json();
results.forEach(result => console.log(result.url));
```

## Static File Access

Uploaded files are served statically and can be accessed via:

```
http://localhost:3000/uploads/{filename}
```

Example:
```
http://localhost:3000/uploads/1234567890-image.jpg
```

## Integration with Other Modules

### Q&A Module

When creating or updating Q&A entries with images:

```javascript
// 1. Upload the image
const uploadResponse = await fetch('/upload/image', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: formData
});
const { url } = await uploadResponse.json();

// 2. Create Q&A entry with image URL
const qnaResponse = await fetch('/qna', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    question: 'What is this?',
    answer: 'This is an answer',
    imageUrl: url  // Use the uploaded image URL
  })
});
```

### Notifications Module

When creating notifications with images:

```javascript
// 1. Upload the image
const uploadResponse = await fetch('/upload/image', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: formData
});
const { url } = await uploadResponse.json();

// 2. Create notification with image URL
const notificationResponse = await fetch('/notifications', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    title: 'New Update',
    message: 'Check out this image',
    type: 'info',
    priority: 'medium',
    imageUrl: url  // Use the uploaded image URL
  })
});
```

### Partner Posts Module

When creating partner posts with images:

```javascript
// 1. Upload the images (logo and content image)
const logoFormData = new FormData();
logoFormData.append('file', logoFile);
const logoResponse = await fetch('/upload/image', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: logoFormData
});
const { url: logoUrl } = await logoResponse.json();

const imageFormData = new FormData();
imageFormData.append('file', imageFile);
const imageResponse = await fetch('/upload/image', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: imageFormData
});
const { url: imageUrl } = await imageResponse.json();

// 2. Create partner post with image URLs
const postResponse = await fetch('/partner-posts', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    title: 'Partner Update',
    content: 'Content here',
    partnerName: 'Partner Name',
    partnerLogo: logoUrl,
    imageUrl: imageUrl
  })
});
```

## Error Handling

### Common Errors

**1. No file provided**
```json
{
  "statusCode": 400,
  "message": "No file provided",
  "error": "Bad Request"
}
```

**2. Invalid file format**
```json
{
  "statusCode": 400,
  "message": "Invalid file format. Allowed formats: image/jpeg, image/png, image/gif",
  "error": "Bad Request"
}
```

**3. File size exceeds limit**
```json
{
  "statusCode": 400,
  "message": "File size exceeds maximum limit of 5MB",
  "error": "Bad Request"
}
```

**4. Unauthorized**
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

## Testing

### Unit Tests

Run upload module tests:
```bash
npm test -- upload
```

### Manual Testing

Use the provided test scripts:

**PowerShell (Windows):**
```powershell
.\test-upload.ps1
```

**Bash (Linux/Mac):**
```bash
chmod +x test-upload.sh
./test-upload.sh
```

**HTTP File (VS Code REST Client):**
Open `test-upload.http` in VS Code with REST Client extension installed.

## Security Considerations

1. **Authentication Required:** All upload endpoints require valid JWT authentication
2. **File Type Validation:** Only image files (JPEG, PNG, GIF) are accepted
3. **File Size Limits:** Maximum 5MB per file to prevent abuse
4. **File Name Sanitization:** Original filenames are preserved but prefixed with timestamp
5. **Storage Location:** Files are stored within the application directory structure

## Performance Considerations

1. **File Size:** Keep uploads under 5MB for optimal performance
2. **Concurrent Uploads:** The server can handle multiple concurrent uploads
3. **Storage:** Monitor disk space usage in the uploads directory
4. **Cleanup:** Implement periodic cleanup of unused files if needed

## Future Enhancements

Potential improvements for future versions:

- [ ] Image resizing and optimization
- [ ] Cloud storage integration (AWS S3, Google Cloud Storage)
- [ ] File deletion endpoint
- [ ] Image thumbnail generation
- [ ] Support for additional file types (videos, documents)
- [ ] Virus scanning integration
- [ ] Upload progress tracking
- [ ] Batch upload with progress reporting

## Troubleshooting

### Issue: Files not uploading

**Check:**
1. JWT token is valid and not expired
2. File size is under 5MB
3. File type is JPEG, PNG, or GIF
4. `uploads` directory exists and has write permissions

### Issue: Uploaded files not accessible

**Check:**
1. Static file serving is configured in `main.ts`
2. File path in response matches actual file location
3. Server is running and accessible

### Issue: "No file provided" error

**Check:**
1. Form field name is `file` for single upload or `files` for multiple
2. Content-Type header is `multipart/form-data`
3. File is properly attached to the request

## Support

For issues or questions:
1. Check the API documentation at `/api/docs` (Swagger UI)
2. Review the test files for examples
3. Check server logs for detailed error messages
