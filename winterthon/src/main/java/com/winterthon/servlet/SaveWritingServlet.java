package com.winterthon.servlet;

import java.io.IOException;

import com.winterthon.dao.WritingSessionDAO;
import com.winterthon.model.User;

import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

public class SaveWritingServlet extends HttpServlet {
	protected void doPost(HttpServletRequest req, HttpServletResponse resp)
	        throws IOException {

	    HttpSession session = req.getSession(false);
	    if (session == null || session.getAttribute("user") == null) {
	        resp.sendError(HttpServletResponse.SC_UNAUTHORIZED);
	        return;
	    }

	    User user = (User) session.getAttribute("user");

	    int sessionId = Integer.parseInt(req.getParameter("sessionId"));
	    String title = req.getParameter("title");
	    String content = req.getParameter("content");

	    try {
	        boolean updated = new WritingSessionDAO()
	                .updateIfOwner(sessionId, user.getId(), title, content);

	        if (!updated) {
	            resp.sendError(HttpServletResponse.SC_FORBIDDEN,
	                    "You do not own this document");
	            return;
	        }

	        resp.getWriter().write("OK");

	    } catch (Exception e) {
	        resp.sendError(500);
	    }
	}

}
