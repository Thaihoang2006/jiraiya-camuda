package com.example.demo.dao;

/**
 * Interface IGenericDao trong package dao, kế thừa trực tiếp từ
 * com.example.demo.hibernateDao.IGenericDao để tương thích với cấu trúc của thầy.
 */
public interface IGenericDao<Pk, Entity> extends com.example.demo.hibernateDao.IGenericDao<Pk, Entity> {
}