package com.example.snsapi.viewmodel;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class UploadViewModel {
    private long userId;
    private String username;
    private long upId;
    private String title;
    private long parentId;
//    private long favorite;
//    private long view;
    private LocalDateTime createdAt;
}
