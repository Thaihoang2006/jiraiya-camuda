package com.example.jiraiya.dao;

/**
 * Interface IGenericDao trong package dao, kế thừa trực tiếp từ
 * com.example.jiraiya.hibernateDao.IGenericDao để tương thích với cấu trúc của thầy.
 */
public interface IGenericDao<Pk, Entity> extends com.example.jiraiya.hibernateDao.IGenericDao<Pk, Entity> {
}