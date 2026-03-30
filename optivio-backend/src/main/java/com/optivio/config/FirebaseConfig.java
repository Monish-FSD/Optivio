package com.optivio.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import org.springframework.context.annotation.Configuration;

import javax.annotation.PostConstruct;
import java.io.IOException;

@Configuration
public class FirebaseConfig {

    @PostConstruct
    public void initialize() {
        try {
            if (FirebaseApp.getApps().isEmpty()) {
                java.io.InputStream serviceAccount = 
                    getClass().getClassLoader().getResourceAsStream("optivio.json");

                if (serviceAccount == null) {
                    System.err.println("❌ ERROR: optivio.json NOT FOUND in src/main/resources!");
                    System.err.println("Please make sure you have the file 'optivio.json' in 'optivio-backend/src/main/resources/'");
                    return;
                }

                FirebaseOptions options = FirebaseOptions.builder()
                        .setCredentials(GoogleCredentials.fromStream(serviceAccount))
                        .build();

                FirebaseApp.initializeApp(options);
                System.out.println("✅ Firebase initialized successfully with optivio.json");
            }
        } catch (IOException e) {
            System.err.println("❌ Firebase initialization failed: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
