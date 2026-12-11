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
    @Insert("INSERT INTO favorites(user_id, u_id, created_at) VALUES(#{userId}, #{uId}, CURRENT_TIMESTAMP)")
    void insertFavorite(Favorites favorites);

    //いいね削除処理
    @Delete("DELETE FROM favorites WHERE u_id = #{uId} AND user_id = #{userId}")
    void deleteFavorite(Favorites favorites);

    //いいねをしてるかどうか確認
    @Select("SELECT * FROM favorites WHERE u_id = #{uId} AND user_id = #{userId}")
    Favorites getExistsFavorite(Favorites favorites);

    //いいね数取得
    @Select("SELECT u_id, COUNT(*)AS favorite_count FROM favorites GROUP BY u_id")
    List<FavoriteCount> getFavoriteCount();

}
