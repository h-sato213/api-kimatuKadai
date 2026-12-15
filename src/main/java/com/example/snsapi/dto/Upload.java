package com.example.snsapi.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class Upload {
    private long upId;
    private String title;
    private long userId;
    private long parentId;
    private LocalDateTime createdAt;
}
