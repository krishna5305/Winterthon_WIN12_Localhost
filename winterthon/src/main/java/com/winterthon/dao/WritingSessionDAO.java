package com.winterthon.dao;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

import com.winterthon.model.WritingSession;
import com.winterthon.util.DBUtil;

public class WritingSessionDAO {

    // Create new document
    public int create(int userId, String title) throws Exception {
        String sql = "INSERT INTO writing_sessions(user_id, title, content) VALUES (?, ?, '')";
        try (Connection con = DBUtil.getConnection();
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            ps.setInt(1, userId);
            ps.setString(2, title);
            ps.executeUpdate();

            ResultSet rs = ps.getGeneratedKeys();
            if (rs.next()) return rs.getInt(1);
        }
        return -1;
    }

    // Autosave / Manual save
    public boolean updateIfOwner(int docId, int userId,
            String title, String content) throws Exception {

        String sql =
            "UPDATE writing_sessions SET title=?, content=? " +
            "WHERE id=? AND user_id=?";

        try (Connection con = DBUtil.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setString(1, title);
            ps.setString(2, content);
            ps.setInt(3, docId);
            ps.setInt(4, userId);

            return ps.executeUpdate() == 1;
        }
    }



    // Fetch document list
    public List<WritingSession> list(int userId) throws Exception {
        List<WritingSession> list = new ArrayList<>();
        String sql = "SELECT id, title, updated_at FROM writing_sessions WHERE user_id=? AND is_active=1 ORDER BY updated_at DESC";

        try (Connection con = DBUtil.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();

            while (rs.next()) {
                WritingSession ws = new WritingSession();
                ws.setId(rs.getInt("id"));
                ws.setTitle(rs.getString("title"));
                ws.setUpdatedAt(rs.getTimestamp("updated_at"));
                list.add(ws);
            }
        }
        return list;
    }

    // Load document
    public WritingSession get(int id) throws Exception {
        String sql = "SELECT * FROM writing_sessions WHERE id=?";
        try (Connection con = DBUtil.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setInt(1, id);
            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                WritingSession ws = new WritingSession();
                ws.setId(id);
                ws.setTitle(rs.getString("title"));
                ws.setContent(rs.getString("content"));
                return ws;
            }
        }
        return null;
    }public WritingSession getByIdAndUser(int docId, int userId) throws Exception {
        String sql = "SELECT * FROM writing_sessions WHERE id=? AND user_id=?";

        try (Connection con = DBUtil.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setInt(1, docId);
            ps.setInt(2, userId);

            ResultSet rs = ps.executeQuery();
            if (rs.next()) {
                WritingSession ws = new WritingSession();
                ws.setId(rs.getInt("id"));
                ws.setTitle(rs.getString("title"));
                ws.setContent(rs.getString("content"));
                return ws;
            }
        }
        return null;
    }

 // Check if title exists for user
    public boolean titleExists(int userId, String title) throws Exception {
        String sql = "SELECT 1 FROM writing_sessions WHERE user_id=? AND title=? AND is_active=1";
        try (Connection con = DBUtil.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setInt(1, userId);
            ps.setString(2, title);
            return ps.executeQuery().next();
        }
    }

    // Create document with UNIQUE title per user
    public int createUnique(int userId, String title) throws Exception {
        if (titleExists(userId, title)) {
            throw new IllegalArgumentException("DUPLICATE_TITLE");
        }

        String sql = "INSERT INTO writing_sessions(user_id, title, content) VALUES (?, ?, '')";
        try (Connection con = DBUtil.getConnection();
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            ps.setInt(1, userId);
            ps.setString(2, title);
            ps.executeUpdate();

            ResultSet rs = ps.getGeneratedKeys();
            if (rs.next()) return rs.getInt(1);
        }
        return -1;
    }

    // Load document by TITLE + USER
    public WritingSession getByTitleAndUser(String title, int userId) throws Exception {

        String sql =
            "SELECT * FROM writing_sessions " +
            "WHERE user_id = ? " +
            "AND TRIM(LOWER(title)) = TRIM(LOWER(?)) " +
            "AND is_active = 1 " +
            "LIMIT 1";

        try (Connection con = DBUtil.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setInt(1, userId);
            ps.setString(2, title);

            ResultSet rs = ps.executeQuery();
            if (rs.next()) {
                return map(rs);
            }
        }
        return null;
    }

    private WritingSession map(ResultSet rs) throws Exception {
        WritingSession ws = new WritingSession();

        ws.setId(rs.getInt("id"));
        ws.setUserId(rs.getInt("user_id"));
        ws.setTitle(rs.getString("title"));
        ws.setContent(rs.getString("content"));
        ws.setCreatedAt(rs.getTimestamp("created_at"));
        ws.setUpdatedAt(rs.getTimestamp("updated_at"));
        ws.setDeviceInfo(rs.getString("device_info"));
        ws.setIpAddress(rs.getString("ip_address"));
        ws.setIsActive(rs.getInt("is_active"));

        return ws;
    }
    public void softDelete(int docId, int userId) throws Exception {
        String sql =
            "UPDATE writing_sessions SET is_active = 0 " +
            "WHERE id = ? AND user_id = ?";

        try (Connection con = DBUtil.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setInt(1, docId);
            ps.setInt(2, userId);
            ps.executeUpdate();
        }
    }

}
