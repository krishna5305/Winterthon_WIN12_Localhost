package com.winterthon.servlet;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import com.winterthon.dao.WritingSessionDAO;
import com.winterthon.model.User;

public class CreateDocumentServlet extends HttpServlet {
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws IOException {

        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            resp.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        User user = (User) session.getAttribute("user");
        String title = req.getParameter("title");

        try {
            int id = new WritingSessionDAO().createUnique(user.getId(), title);
            resp.getWriter().write(String.valueOf(id));
        } catch (IllegalArgumentException e) {
            resp.sendError(409, "DUPLICATE_TITLE");
        } catch (Exception e) {
            resp.sendError(500);
        }
    }
}

