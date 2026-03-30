package com.optivio.service;

import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class SettingsService {

    public Map<String, String> getGlobalSettings() {
        Map<String, String> settings = new HashMap<>();
        settings.put("theme", "dark");
        settings.put("language", "en-US");
        settings.put("currency", "USD");
        return settings;
    }

    public Map<String, String> updateSettings(Map<String, String> updates) {
        return updates;
    }
}
