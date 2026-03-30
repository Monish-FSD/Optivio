package com.optivio.dto;

public class InsightDTO {
    private String text;
    private String sentiment; // "POSITIVE", "NEGATIVE", "NEUTRAL"

    public InsightDTO() {}

    public InsightDTO(String text, String sentiment) {
        this.text = text;
        this.sentiment = sentiment;
    }

    public String getText() { return text; }
    public void setText(String text) { this.text = text; }

    public String getSentiment() { return sentiment; }
    public void setSentiment(String sentiment) { this.sentiment = sentiment; }
}
