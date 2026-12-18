package com.example.snsapi.repository;

import com.example.snsapi.dto.FavoriteCount;
import com.example.snsapi.dto.Favorites;
import com.example.snsapi.mapper.FavoriteMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class FavoriteRepository {
    private final FavoriteMapper favoriteMapper;

    public FavoriteRepository(FavoriteMapper favoriteMapper) {
        this.favoriteMapper = favoriteMapper;
    }

    public void insertFavorite(Favorites favorites) {
        favoriteMapper.insertFavorite(favorites);
    }

    public void deleteFavorite(Favorites favorites) {
        favoriteMapper.deleteFavorite(favorites);
    }

    public Favorites getExistsFavorite(Favorites favorites) {
        Favorites existsFavorites = favoriteMapper.getExistsFavorite(favorites);
        return existsFavorites;
    }

    public List<FavoriteCount> getFavoriteCount() {
        return  favoriteMapper.getFavoriteCount();
    }
}

