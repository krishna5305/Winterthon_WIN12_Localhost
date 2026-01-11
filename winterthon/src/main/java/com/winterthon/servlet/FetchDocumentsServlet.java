package com.winterthon.servlet;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.List;
import com.winterthon.dao.WritingSessionDAO;
import com.winterthon.model.User;
import com.winterthon.model.WritingSession;
import com.google.gson.Gson;

public class FetchDocumentsServlet extends HttpServlet {
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws IOException {

        User user = (User) req.getSession().getAttribute("user");

        try {
            List<WritingSession> list = new WritingSessionDAO().list(user.getId());
            resp.setContentType("application/json");
            resp.getWriter().write(new Gson().toJson(list));
        } catch (Exception e) {
            resp.sendError(500);
        }
    }
}
