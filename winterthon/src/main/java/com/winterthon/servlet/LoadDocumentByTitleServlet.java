package com.winterthon.servlet;

import java.io.IOException;

import com.winterthon.dao.WritingSessionDAO;
import com.winterthon.model.User;
import com.winterthon.model.WritingSession;

import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

@WebServlet("/load-doc-by-title")   // ⭐ THIS IS MISSING
public class LoadDocumentByTitleServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws IOException {

        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            resp.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        User user = (User) session.getAttribute("user");
        String title = req.getParameter("title");

        if (title == null || title.trim().isEmpty()) {
            resp.sendError(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        try {
            WritingSession ws =
                new WritingSessionDAO().getByTitleAndUser(title, user.getId());

            if (ws == null) {
                resp.sendError(HttpServletResponse.SC_NOT_FOUND);
                return;
            }

            resp.setContentType("application/json");
            resp.setCharacterEncoding("UTF-8");

            String json =
                "{"
                + "\"id\":" + ws.getId() + ","
                + "\"title\":\"" + escapeJson(ws.getTitle()) + "\","
                + "\"content\":\"" + escapeJson(ws.getContent()) + "\""
                + "}";

            resp.getWriter().write(json);

        } catch (Exception e) {
            e.printStackTrace();
            resp.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        }
    }

    private String escapeJson(String s) {
        if (s == null) return "";
        return s
            .replace("\\", "\\\\")
            .replace("\"", "\\\"")
            .replace("\n", "\\n")
            .replace("\r", "\\r")
            .replace("\t", "\\t");
    }
}
