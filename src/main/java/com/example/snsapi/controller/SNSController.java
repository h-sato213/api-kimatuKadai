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
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/sns")
public class SNSController {
    private final SNSService snsService;

    public SNSController(SNSService snsService) {
        this.snsService = snsService;
    }

    @GetMapping
    public ResponseEntity<List<UploadViewModel>> timeline(@AuthenticationPrincipal CustomUserDetails customUserDetails) {
        List<UploadViewModel> uploads = snsService.getAllUploads();

        return ResponseEntity.ok(uploads);
    }

    @PostMapping
    public ResponseEntity<Upload> uploadData(@AuthenticationPrincipal CustomUserDetails customUserDetails, UriComponentsBuilder uriBuilder, @RequestBody Upload upload){

        upload.setUserId(customUserDetails.getUserId());
        Upload createdUpload = snsService.insertUpload(upload);

        URI location = uriBuilder.path("/sns/upload/{id}").buildAndExpand(createdUpload.getUpId()).toUri();

        return ResponseEntity.created(location).body(createdUpload);
    }


}
