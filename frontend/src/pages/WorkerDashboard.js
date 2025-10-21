import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { API } from "@/App";
import { useNavigate } from "react-router-dom";
import { Briefcase, LogOut, MessageSquare, Star, Plus, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const WorkerDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [conversations, setConversations] = useState([]);
  
  const [formData, setFormData] = useState({
    skills: [],
    categories: [],
    work_industry: "",
    projects: [],
    hourly_rate: "",
    daily_rate: "",
    location: "",
    bio: ""
  });
  
  const [newSkill, setNewSkill] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newProject, setNewProject] = useState({ title: "", description: "", completed_at: "" });

  useEffect(() => {
    fetchProfile();
    fetchCategories();
    fetchReviews();
    fetchConversations();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${API}/workers/profile`);
      setProfile(response.data);
      setFormData({
        skills: response.data.skills || [],
        categories: response.data.categories || [],
        work_industry: response.data.work_industry || "",
        projects: response.data.projects || [],
        hourly_rate: response.data.hourly_rate || "",
        daily_rate: response.data.daily_rate || "",
        location: response.data.location || "",
        bio: response.data.bio || ""
      });
    } catch (error) {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API}/categories`);
      setCategories(response.data.categories);
    } catch (error) {
      console.error("Failed to load categories");
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`${API}/reviews/${user.id}`);
      setReviews(response.data);
    } catch (error) {
      console.error("Failed to load reviews");
    }
  };

  const fetchConversations = async () => {
    try {
      const response = await axios.get(`${API}/messages/conversations/list`);
      setConversations(response.data);
    } catch (error) {
      console.error("Failed to load conversations");
    }
  };

  const handleSave = async () => {
    try {
      const updateData = {
        ...formData,
        hourly_rate: formData.hourly_rate ? parseFloat(formData.hourly_rate) : null,
        daily_rate: formData.daily_rate ? parseFloat(formData.daily_rate) : null
      };
      await axios.put(`${API}/workers/profile`, updateData);
      toast.success("Profile updated successfully!");
      setEditing(false);
      fetchProfile();
    } catch (error) {
      toast.error("Failed to update profile");
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData({ ...formData, skills: [...formData.skills, newSkill.trim()] });
      setNewSkill("");
    }
  };

  const removeSkill = (skill) => {
    setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) });
  };

  const addCategory = () => {
    if (newCategory.trim() && !formData.categories.includes(newCategory.trim())) {
      setFormData({ ...formData, categories: [...formData.categories, newCategory.trim()] });
      setNewCategory("");
    }
  };

  const removeCategory = (category) => {
    setFormData({ ...formData, categories: formData.categories.filter(c => c !== category) });
  };

  const addProject = () => {
    if (newProject.title.trim() && newProject.description.trim()) {
      setFormData({ ...formData, projects: [...formData.projects, newProject] });
      setNewProject({ title: "", description: "", completed_at: "" });
    }
  };

  const removeProject = (index) => {
    setFormData({ ...formData, projects: formData.projects.filter((_, i) => i !== index) });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Briefcase className="h-7 w-7 text-indigo-600" />
            <span className="text-xl font-bold text-gray-900">WorkHub</span>
          </div>
          <div className="flex items-center gap-4">
            <Button 
              data-testid="messages-nav-btn"
              variant="ghost" 
              onClick={() => navigate('/messages/' + conversations[0]?.user?.id)}
              disabled={conversations.length === 0}
            >
              <MessageSquare className="h-5 w-5 mr-2" />
              Messages
              {conversations.filter(c => c.unread > 0).length > 0 && (
                <Badge className="ml-2" variant="destructive">
                  {conversations.filter(c => c.unread > 0).length}
                </Badge>
              )}
            </Button>
            <span className="text-sm text-gray-700">{user.name}</span>
            <Button data-testid="logout-btn" variant="outline" onClick={onLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8" data-testid="worker-dashboard">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Worker Dashboard</h1>
          {!editing ? (
            <Button data-testid="edit-profile-btn" onClick={() => setEditing(true)}>Edit Profile</Button>
          ) : (
            <div className="flex gap-2">
              <Button data-testid="cancel-edit-btn" variant="outline" onClick={() => { setEditing(false); fetchProfile(); }}>Cancel</Button>
              <Button data-testid="save-profile-btn" onClick={handleSave}>Save Changes</Button>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Profile Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Bio</Label>
                  {editing ? (
                    <Textarea
                      data-testid="bio-input"
                      placeholder="Tell us about yourself..."
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      rows={4}
                    />
                  ) : (
                    <p className="text-gray-700 mt-1">{profile.bio || "No bio added yet"}</p>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Location</Label>
                    {editing ? (
                      <Input
                        data-testid="location-input"
                        placeholder="City, Country"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      />
                    ) : (
                      <p className="text-gray-700 mt-1">{profile.location || "Not specified"}</p>
                    )}
                  </div>
                  <div>
                    <Label>Work Industry</Label>
                    {editing ? (
                      <Input
                        data-testid="industry-input"
                        placeholder="e.g., Construction"
                        value={formData.work_industry}
                        onChange={(e) => setFormData({ ...formData, work_industry: e.target.value })}
                      />
                    ) : (
                      <p className="text-gray-700 mt-1">{profile.work_industry || "Not specified"}</p>
                    )}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Hourly Rate ($)</Label>
                    {editing ? (
                      <Input
                        data-testid="hourly-rate-input"
                        type="number"
                        placeholder="50"
                        value={formData.hourly_rate}
                        onChange={(e) => setFormData({ ...formData, hourly_rate: e.target.value })}
                      />
                    ) : (
                      <p className="text-gray-700 mt-1">{profile.hourly_rate ? `$${profile.hourly_rate}/hr` : "Not specified"}</p>
                    )}
                  </div>
                  <div>
                    <Label>Daily Rate ($)</Label>
                    {editing ? (
                      <Input
                        data-testid="daily-rate-input"
                        type="number"
                        placeholder="400"
                        value={formData.daily_rate}
                        onChange={(e) => setFormData({ ...formData, daily_rate: e.target.value })}
                      />
                    ) : (
                      <p className="text-gray-700 mt-1">{profile.daily_rate ? `$${profile.daily_rate}/day` : "Not specified"}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Skills */}
            <Card>
              <CardHeader>
                <CardTitle>Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 mb-4">
                  {formData.skills.map((skill, index) => (
                    <Badge key={index} variant="secondary" className="px-3 py-1">
                      {skill}
                      {editing && (
                        <button 
                          data-testid={`remove-skill-${index}`}
                          onClick={() => removeSkill(skill)} 
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </Badge>
                  ))}
                  {formData.skills.length === 0 && !editing && (
                    <p className="text-gray-500">No skills added yet</p>
                  )}
                </div>
                {editing && (
                  <div className="flex gap-2">
                    <Input
                      data-testid="add-skill-input"
                      placeholder="Add a skill"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                    />
                    <Button data-testid="add-skill-btn" onClick={addSkill} size="icon">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Categories</CardTitle>
                <CardDescription>Select from existing or add your own</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 mb-4">
                  {formData.categories.map((category, index) => (
                    <Badge key={index} variant="default" className="px-3 py-1">
                      {category}
                      {editing && (
                        <button 
                          data-testid={`remove-category-${index}`}
                          onClick={() => removeCategory(category)} 
                          className="ml-2 text-white hover:text-red-200"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </Badge>
                  ))}
                  {formData.categories.length === 0 && !editing && (
                    <p className="text-gray-500">No categories selected</p>
                  )}
                </div>
                {editing && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2 mb-2">
                      {categories.filter(cat => !formData.categories.includes(cat)).map((cat) => (
                        <Button
                          key={cat}
                          data-testid={`select-category-${cat.toLowerCase()}`}
                          variant="outline"
                          size="sm"
                          onClick={() => setFormData({ ...formData, categories: [...formData.categories, cat] })}
                        >
                          + {cat}
                        </Button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        data-testid="add-category-input"
                        placeholder="Add custom category"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCategory())}
                      />
                      <Button data-testid="add-category-btn" onClick={addCategory} size="icon">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Projects */}
            <Card>
              <CardHeader>
                <CardTitle>Projects Portfolio</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {formData.projects.map((project, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg">{project.title}</h4>
                          <p className="text-gray-600 mt-1">{project.description}</p>
                          {project.completed_at && (
                            <p className="text-sm text-gray-500 mt-2">Completed: {project.completed_at}</p>
                          )}
                        </div>
                        {editing && (
                          <Button
                            data-testid={`remove-project-${index}`}
                            variant="ghost"
                            size="icon"
                            onClick={() => removeProject(index)}
                          >
                            <X className="h-4 w-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                  {formData.projects.length === 0 && !editing && (
                    <p className="text-gray-500">No projects added yet</p>
                  )}
                </div>
                {editing && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button data-testid="add-project-btn" className="mt-4" variant="outline">
                        <Plus className="h-4 w-4 mr-2" /> Add Project
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Project</DialogTitle>
                        <DialogDescription>Add a project to your portfolio</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label>Project Title</Label>
                          <Input
                            data-testid="project-title-input"
                            placeholder="Kitchen Renovation"
                            value={newProject.title}
                            onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>Description</Label>
                          <Textarea
                            data-testid="project-description-input"
                            placeholder="Describe the project..."
                            value={newProject.description}
                            onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                            rows={3}
                          />
                        </div>
                        <div>
                          <Label>Completed Date (Optional)</Label>
                          <Input
                            data-testid="project-date-input"
                            placeholder="January 2025"
                            value={newProject.completed_at}
                            onChange={(e) => setNewProject({ ...newProject, completed_at: e.target.value })}
                          />
                        </div>
                        <Button data-testid="save-project-btn" onClick={addProject} className="w-full">Add Project</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Stats Card */}
            <Card>
              <CardHeader>
                <CardTitle>Your Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Rating</span>
                  <div className="flex items-center gap-1">
                    <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                    <span className="font-semibold">{profile.average_rating.toFixed(1)}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Reviews</span>
                  <span className="font-semibold">{profile.total_reviews}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Messages</span>
                  <span className="font-semibold">{conversations.length}</span>
                </div>
              </CardContent>
            </Card>

            {/* Reviews */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                {reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.slice(0, 3).map((review) => (
                      <div key={review.id} className="border-b pb-3 last:border-0">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${i < review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-gray-600">{review.comment}</p>
                        <p className="text-xs text-gray-400 mt-1">- {review.hirer_name}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No reviews yet</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkerDashboard;
