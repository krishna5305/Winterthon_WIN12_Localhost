package com.winterthon.servlet;

import java.io.IOException;

import com.google.gson.Gson;
import com.winterthon.dao.WritingSessionDAO;
import com.winterthon.model.User;
import com.winterthon.model.WritingSession;

import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

public class LoadDocumentServlet extends HttpServlet {
	protected void doGet(HttpServletRequest req, HttpServletResponse resp)
	        throws IOException {

	    HttpSession session = req.getSession(false);
	    if (session == null || session.getAttribute("user") == null) {
	        resp.sendError(HttpServletResponse.SC_UNAUTHORIZED);
	        return;
	    }

	    User user = (User) session.getAttribute("user");
	    int docId = Integer.parseInt(req.getParameter("id"));

	    try {
	        WritingSession ws =
	            new WritingSessionDAO().getByIdAndUser(docId, user.getId());

	        if (ws == null) {
	            resp.sendError(HttpServletResponse.SC_FORBIDDEN,
	                    "You do not own this document");
	            return;
	        }

	        resp.setContentType("application/json");
	        resp.getWriter().write(new Gson().toJson(ws));

	    } catch (Exception e) {
	        resp.sendError(500);
	    }
	}

}
