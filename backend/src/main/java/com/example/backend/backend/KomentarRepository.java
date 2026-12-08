package com.example.backend.backend;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface KomentarRepository extends JpaRepository<Komentar, Integer> {

    List<Komentar> findByReceptIdOrderByDatumObjaveAsc(Integer receptId);
}
