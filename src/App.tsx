import { Content } from "./component/Content";

function App() {

  function callServer() {
    return new Promise<number>((resolve) => {
      setTimeout(() => resolve(200), 2000);
    });
  }

  async function updateUserName() {

  }

  return <div className="flex flex-col gap-2 w-1/2 p-2">

    <p>Title: titlePlaceholder</p>
    <input className="p-2 border-2 rounded"></input>
    <p className="text-xs text-red-600">error message placeholder</p>
    <button onClick={updateUserName} disabled={false} className="bg-green-600 disabled:bg-gray-500 text-stone-200 p-2 rounded ">Submit</button>
    <Content/>
  </div>;
}

export default App
