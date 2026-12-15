package com.example.snsapi.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class Favorites {
    private long userId;
    private long upId;
    private LocalDateTime createdAt;
}
