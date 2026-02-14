import { Layout } from "@/components/layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, ArrowRight, Clock, Box, Layers, Activity } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const recentProjects = [
    { id: 1, name: "ESP32-IoT-Gateway", status: "Done", date: "2h ago", type: "Controller" },
    { id: 2, name: "LoRa-Sensor-Node", status: "Planning", date: "5h ago", type: "Sensor" },
    { id: 3, name: "Power-BMS-4S", status: "Feedback", date: "1d ago", type: "Power" },
  ];

  return (
    <Layout>
      <div className="flex-1 overflow-auto p-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Manage your AI-generated hardware projects.</p>
          </div>
          <Link href="/project/new">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" /> New Project
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-card/50 backdrop-blur border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Projects</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono">12</div>
              <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <Activity className="w-3 h-3 text-primary" /> +2 this week
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 backdrop-blur border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">GPU Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono">45%</div>
              <div className="text-xs text-muted-foreground mt-1 text-green-400">Optimal</div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 backdrop-blur border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Component Library</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono">8.4k</div>
              <div className="text-xs text-muted-foreground mt-1">Indexed parts</div>
            </CardContent>
          </Card>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" /> Recent Activity
            </h2>
            <Button variant="ghost" size="sm" className="text-xs">View All</Button>
          </div>
          
          <div className="grid gap-4">
            {recentProjects.map((project) => (
              <Link key={project.id} href={`/project/${project.id}`}>
                <div className="group relative bg-card hover:bg-accent/5 border border-border rounded-lg p-4 transition-all duration-200 hover:border-primary/50 cursor-pointer overflow-hidden">
                  <div className="absolute inset-y-0 left-0 w-1 bg-primary/0 group-hover:bg-primary transition-all duration-200" />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-md bg-secondary flex items-center justify-center">
                        <Layers className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <h3 className="font-semibold group-hover:text-primary transition-colors">{project.name}</h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-2">
                          <span className="flex items-center gap-1"><Box className="w-3 h-3" /> {project.type}</span>
                          <span>•</span>
                          <span>{project.date}</span>
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <Badge variant={project.status === 'Done' ? 'default' : 'outline'} className={cn(
                        project.status === 'Done' && "bg-green-500/20 text-green-400 border-green-500/30",
                        project.status === 'Feedback' && "bg-amber-500/20 text-amber-400 border-amber-500/30",
                        project.status === 'Planning' && "bg-blue-500/20 text-blue-400 border-blue-500/30",
                      )}>
                        {project.status}
                      </Badge>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
