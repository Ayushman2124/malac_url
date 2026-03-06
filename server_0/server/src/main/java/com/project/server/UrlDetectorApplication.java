package com.project.server;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
import org.springframework.context.annotation.Bean;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.beans.factory.annotation.Autowired; // NEW IMPORT

import jakarta.annotation.PostConstruct;
import java.io.BufferedReader;
import java.io.FileReader;
import java.util.HashMap;
import java.util.Map;

@SpringBootApplication
@RestController
@RequestMapping("/api")
public class UrlDetectorApplication {

    // Connects to your new AI Brain (MLEngine.java)
    @Autowired
    private MLEngine mlEngine;

    private Map<String, String> urlDatabase = new HashMap<>();

    public static void main(String[] args) {
        SpringApplication.run(UrlDetectorApplication.class, args);
    }

    // 1. LOAD DATASET (Keep this exactly the same)
    @PostConstruct
    public void loadKaggleDataset() {
        System.out.println("Loading Kaggle Dataset...");
        try (BufferedReader br = new BufferedReader(new FileReader("dataset.csv"))) {
            br.readLine(); // Skip header
            String line;
            while ((line = br.readLine()) != null) {
                String[] data = line.split(",", 2);
                if (data.length >= 2) {
                    String url = cleanUrl(data[0].trim());
                    String type = data[1].trim().toLowerCase();
                    urlDatabase.put(url, type);
                }
            }
            System.out.println("Dataset Loaded! URLs in memory: " + urlDatabase.size());
        } catch (Exception e) {
            System.out.println("Error loading dataset: " + e.getMessage());
        }
    }

    private String cleanUrl(String url) {
        String cleaned = url.toLowerCase()
                .replace("https://", "")
                .replace("http://", "")
                .replace("www.", "");
        if (cleaned.endsWith("/")) {
            cleaned = cleaned.substring(0, cleaned.length() - 1);
        }
        return cleaned;
    }

    // 2. SCAN LOGIC (This is the ONLY part that changed)
    @PostMapping("/scan")
    public Map<String, Object> scanUrl(@RequestBody Map<String, String> request) {
        String originalUrl = request.get("url");
        String cleanInput = cleanUrl(originalUrl);
        
        Map<String, Object> response = new HashMap<>();
        
        // STEP A: Check Database (Memory)
        String status = urlDatabase.getOrDefault(cleanInput, "unknown");

        boolean isSafe = true;
        String threatLevel = "None";
        String message = "Safe website.";
        String engineUsed = "Database (Exact Match)";

        // STEP B: If Unknown, Ask the AI (Weka)
        if (status.equals("unknown")) {
            // CALL THE NEW ML ENGINE
            String aiPrediction = mlEngine.predict(cleanInput);
            engineUsed = "ML Engine (Decision Tree)";

            if (aiPrediction.equals("malicious")) {
                status = "ai-detected-malicious";
                isSafe = false;
                threatLevel = "High";
                message = "AI Detection: Suspicious patterns found!";
            } else {
                status = "ai-detected-safe";
                isSafe = true;
                threatLevel = "Low";
                message = "AI Verification: URL looks safe.";
            }
        } 
        // STEP C: Database Logic (Existing)
        else {
             if (status.equals("phishing") || status.equals("malware") || status.equals("defacement")) {
                isSafe = false;
                threatLevel = "Critical";
                message = "DANGER: Known " + status + " site!";
            }
        }

        response.put("url", originalUrl);
        response.put("isSafe", isSafe);
        response.put("threatLevel", threatLevel);
        response.put("details", message);
        response.put("engine", engineUsed); // Showing which engine was used

        return response;
    }

    // 3. CORS (Keep this exactly the same)
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")
                        .allowedOrigins("http://localhost:5173", "http://localhost:3000")
                        .allowedMethods("GET", "POST");
            }
        };
    }
}