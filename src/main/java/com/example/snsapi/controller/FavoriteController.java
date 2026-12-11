package com.example.snsapi.controller;

import com.example.snsapi.dto.FavoriteCount;
import com.example.snsapi.dto.Favorites;
import com.example.snsapi.security.CustomUserDetails;
import com.example.snsapi.service.FavoriteService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/sns")
public class FavoriteController {
    private final FavoriteService favoriteService;

    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }


    //お気に入り登録処理
    @PostMapping("/favorite/{uId}")
    public ResponseEntity<Favorites> favoriteAdd(@AuthenticationPrincipal CustomUserDetails customUserDetails, @PathVariable long uId) {

        Favorites favorites = favoriteService.insertFavorite(customUserDetails.getUserId(), uId);

        return ResponseEntity.ok(favorites);
    }

    //お気に入り削除
    @DeleteMapping("/favorite/{uId}/delete")
    public ResponseEntity<Void> favoriteDelete(@AuthenticationPrincipal CustomUserDetails customUserDetails, @PathVariable long uId) {
        favoriteService.deleteFavorite(customUserDetails.getUserId(), uId);

        return ResponseEntity.noContent().build();
    }

    //いいね状況確認
    @GetMapping("/favoriteExists/{uId}")
    public ResponseEntity<Boolean> favoriteExists(@AuthenticationPrincipal CustomUserDetails customUserDetails, @PathVariable long uId) {
        boolean existsFavorite = favoriteService.getExistsFavorites(customUserDetails.getUserId(), uId);
        return ResponseEntity.ok(existsFavorite);
    }

    //投稿ごとのいいね数取得
    @GetMapping("/favoriteCount")
    public ResponseEntity<List<FavoriteCount>> favoriteCount() {
        favoriteService.getFavoriteCount();

        return ResponseEntity.ok(favoriteService.getFavoriteCount());
    }
}
