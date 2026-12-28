<?php

namespace App\Http\Controllers;

use App\Models\File;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Models\RedactaUser;
use Illuminate\Support\Facades\Auth;
use App\Http\Requests\StoreFileRequest;



class FileController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param  App\Http\Requests\StoreFileRequest $request
     * @return \Illuminate\Http\Response
     */
    public function store(StoreFileRequest $request)
    {
        $file = $request->file('file');
        $name = $file->getClientOriginalName();
        $uploadsDirPath = config('filesystems.static_files_directory').'/uploads';
        $file->move($uploadsDirPath, $name);
        $file = new File();
        $file->filename = $name;
        $file->redactaUser()->associate(RedactaUser::find($request->user()->id));
        $file->save();
        $currentPath = getcwd();
        chdir($uploadsDirPath);
        $fileExtension = pathinfo($name, PATHINFO_EXTENSION);
        if($fileExtension == 'pdf'){
            shell_exec("pdftoppm -png -r 300 \"$name\" \"$file->id\"; rm \"$name.\"");
        } else {
            shell_exec("mv \"$name\" \"$file->id.$fileExtension\"");
        }
        chdir($currentPath);
        return response()->json([
            'status' => 200,
            'message' => 'OK',
            'data' => [
                'filename' => $name,
                'id' => $file->id
            ]       
        ]);             
    }

    /**
     * Display the specified resource.
     *
     * @param \App\Models\File $file
     * @return \Illuminate\Http\Response
     */
    public function show(File $file)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     *
     * @param \App\Models\File $file
     * @return \Illuminate\Http\Response
     */
    public function edit(File $file)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param \App\Models\File $file
     * @return \Illuminate\Http\Response
     */
    public function update(Request $request, File $file)
    {
        //
        
    }

    /**
     * Remove the specified resource from storage.
     *
     * @param \App\Models\File $file
     * @return \Illuminate\Http\Response
     */
    public function destroy(File $file)
    {
        $this->authorize('delete', $file);
        $file->delete();
        return response()->json([
            'status' => 200,
            'message' => 'OK',
            'data' => $file          
        ]);
    }
}
