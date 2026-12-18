package com.example.snsapi.mapper;

import com.example.snsapi.dto.Upload;
import com.example.snsapi.viewmodel.UploadViewModel;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface SNSMapper {

    //投稿を全部持ってくるやつ
//    @Select("SELECT * FROM upload")
//    List<Upload> getAllUploads();

    @Select("SELECT upload.up_id, upload.title, upload.parent_id, upload.user_id, users.username, upload.created_at FROM upload JOIN users ON upload.user_id = users.user_id")
    List<UploadViewModel> getAllUploads();

    @Insert("INSERT INTO upload(title, user_id, parent_id, created_at) VALUES(#{title}, #{userId}, #{parentId}, CURRENT_TIMESTAMP)")
    @Options(useGeneratedKeys = true, keyProperty = "upId", keyColumn = "up_id")
    void insertUpload(Upload upload);

}
