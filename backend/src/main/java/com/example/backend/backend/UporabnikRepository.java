package com.example.backend.backend;

import com.example.backend.backend.Uporabnik;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UporabnikRepository extends JpaRepository<Uporabnik, Integer> {
    Optional<Uporabnik> findByUsername(String username);
}