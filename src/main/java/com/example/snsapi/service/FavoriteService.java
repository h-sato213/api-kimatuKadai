package com.example.snsapi.service;

import com.example.snsapi.dto.FavoriteCount;
import com.example.snsapi.dto.Favorites;
import com.example.snsapi.repository.FavoriteRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FavoriteService {
    private final FavoriteRepository favoriteRepository;

    public FavoriteService(FavoriteRepository favoriteRepository) {
        this.favoriteRepository = favoriteRepository;
    }

    public Favorites insertFavorite(long userId, long upId) {
        Favorites favorites = new Favorites();
        favorites.setUserId(userId);
        favorites.setUpId(upId);
        favoriteRepository.insertFavorite(favorites);

        return favorites;
    }

    public void deleteFavorite(long userId, long upId) {
        Favorites favorites = new Favorites();
        favorites.setUserId(userId);
        favorites.setUpId(upId);
        favoriteRepository.deleteFavorite(favorites);
    }

    public boolean getExistsFavorites(long userId, long upId) {
        Favorites favorites = new Favorites();
        favorites.setUserId(userId);
        favorites.setUpId(upId);
        if(favoriteRepository.getExistsFavorite(favorites) == null) {
            return false;
        }
        return true;
    }

    public List<FavoriteCount> getFavoriteCount() {
        return favoriteRepository.getFavoriteCount();
    }
}
