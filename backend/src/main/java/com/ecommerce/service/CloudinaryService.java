package com.ecommerce.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

@Slf4j
@Service
@RequiredArgsConstructor
public class CloudinaryService {

    // We still keep the class name as CloudinaryService to avoid breaking other files,
    // but we use local file system storage instead to bypass API key requirements.
    public String uploadImage(MultipartFile file) {
        try {
            Path uploadPath = Paths.get("uploads");
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String filename = System.currentTimeMillis() + "_" + file.getOriginalFilename().replaceAll("[^a-zA-Z0-9\\.\\-]", "_");
            Path filePath = uploadPath.resolve(filename);
            
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            
            String imageUrl = "http://localhost:8081/uploads/" + filename;
            log.info("Image saved locally: {}", imageUrl);
            return imageUrl;
        } catch (IOException e) {
            log.error("Failed to save image locally", e);
            throw new RuntimeException("Failed to upload image: " + e.getMessage());
        }
    }
}