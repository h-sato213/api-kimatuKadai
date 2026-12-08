package com.example.snsapi.service;

import com.example.snsapi.dto.Upload;
import com.example.snsapi.repository.SNSRepository;
import com.example.snsapi.viewmodel.UploadViewModel;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SNSService {
    private final SNSRepository snsRepository;

    public SNSService(SNSRepository snsRepository) {
        this.snsRepository = snsRepository;
    }

//    public List<Upload> getAllUploads() {
//        return snsRepository.getAllUploads();
//    }
    public List<UploadViewModel> getAllUploads() {
        return snsRepository.getAllUploads();
    }
}
