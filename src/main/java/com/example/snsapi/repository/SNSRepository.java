package com.example.snsapi.repository;

import com.example.snsapi.dto.Upload;
import com.example.snsapi.mapper.SNSMapper;
import com.example.snsapi.viewmodel.UploadViewModel;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class SNSRepository {
    private final SNSMapper snsMapper;

    public SNSRepository(SNSMapper snsMapper) {
        this.snsMapper = snsMapper;
    }

//    public List<Upload>  getAllUploads() {
//        return snsMapper.getAllUploads();
//    }

    public List<UploadViewModel> getAllUploads() {
       return snsMapper.getAllUploads();
    }
}
