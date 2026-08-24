package com.attendance.service;

import java.util.List;

/**
 * ABSTRACTION: Generic base service interface.
 * Defines the contract for CRUD operations across all domain services.
 * POLYMORPHISM: Different implementations handle different entity types.
 */
public interface BaseService<T, ID> {

    T create(T dto);

    T getById(ID id);

    List<T> getAll();

    T update(ID id, T dto);

    void delete(ID id);
}
