import { Link, useLocation } from "react-router-dom";
import { IonIcon } from "@ionic/react";
import { gridOutline } from "ionicons/icons";
import { peopleOutline } from "ionicons/icons";
import "./Sidebar.css";

function Sidebar() {
    const { pathname } = useLocation();
    const getItemClassName = (isActive) =>
        `sidebar__item${isActive ? " sidebar__item--active" : ""}`;

    return (
        <aside className="sidebar">
            <div className="sidebar__logo">
                <h1>MTN</h1>
            </div>
            <nav className="sidebar__nav">
                <ul>
                    <li className={getItemClassName(pathname === "/")}>
                        <Link to="/">
                            <IonIcon icon={gridOutline} />
                            <span>Dashboard</span>
                        </Link>
                    </li>
                    <li className={getItemClassName(pathname === "/usuarios")}>
                        <Link to="/usuarios">
                            <IonIcon icon={peopleOutline} />
                            <span>Usuarios</span>
                        </Link>
                    </li>
                </ul>
            </nav>
        </aside>
    );
}

export default Sidebar;
