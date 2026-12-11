package com.example.snsapi.controller;

import com.example.snsapi.dto.Favorites;
import com.example.snsapi.dto.Upload;
import com.example.snsapi.security.CustomUserDetails;
import com.example.snsapi.service.FavoriteService;
import com.example.snsapi.service.SNSService;
import com.example.snsapi.viewmodel.UploadViewModel;
import org.apache.ibatis.annotations.Delete;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/sns")
public class SNSController {
    private final SNSService snsService;

    public SNSController(SNSService snsService) {
        this.snsService = snsService;
    }

    @GetMapping
    public ResponseEntity<List<UploadViewModel>> timeline(Model model, @AuthenticationPrincipal CustomUserDetails customUserDetails) {
        List<UploadViewModel> uploads = snsService.getAllUploads();


        return ResponseEntity.ok(uploads);
    }


}
