package com.example.snsapi.mapper;

import com.example.snsapi.dto.FavoriteCount;
import com.example.snsapi.dto.Favorites;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface FavoriteMapper {
    //いいね追加処理
    @Insert("INSERT INTO favorites(user_id, up_id, created_at) VALUES(#{userId}, #{upId}, CURRENT_TIMESTAMP)")
    void insertFavorite(Favorites favorites);

    //いいね削除処理
    @Delete("DELETE FROM favorites WHERE up_id = #{upId} AND user_id = #{userId}")
    void deleteFavorite(Favorites favorites);

    //いいねをしてるかどうか確認
    @Select("SELECT * FROM favorites WHERE up_id = #{upId} AND user_id = #{userId}")
    Favorites getExistsFavorite(Favorites favorites);

    //いいね数取得
    @Select("SELECT up_id, COUNT(*)AS favorite_count FROM favorites GROUP BY up_id")
    List<FavoriteCount> getFavoriteCount();

}
